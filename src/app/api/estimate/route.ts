
import { NextResponse } from "next/server";

const RATE = {
  small: { price: 4, capacity: 100 },
  medium: { price: 8, capacity: 200 },
  large: { price: 16, capacity: 400 },
  paas: { price: 6, capacity: 150 },
  saas: 150,
  storage: 2,
  transfer: 5,
};

const UTILISATION = 0.70;
const HOURS_MONTH = 720;

const required = (rps: number, capacity: number) =>
  Math.max(1, Math.ceil(rps / (capacity * UTILISATION)));

function calculateIaaS(rps: number) {
  const options = [
    { name: "Small", ...RATE.small },
    { name: "Medium", ...RATE.medium },
    { name: "Large", ...RATE.large },
  ];

  return options
    .map((vm) => {
      const count = required(rps, vm.capacity);
      return { ...vm, count, cost: count * vm.price };
    })
    .sort((a, b) => a.cost - b.cost)[0];
}

export async function GET() {
  return NextResponse.json({
    status: "healthy",
    project: "CloudWise",
    problem: 2,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const users = Number(body.users);
    const storageGB = Number(body.storageGB);
    const dataOutGB = Number(body.dataOutGB);
    const traffic = body.traffic;

    if (
      !Number.isFinite(users) || users < 1 ||
      !Number.isFinite(storageGB) || storageGB < 0 ||
      !Number.isFinite(dataOutGB) || dataOutGB < 0 ||
      !Array.isArray(traffic) ||
      traffic.length !== 24 ||
      traffic.some((v: unknown) =>
        typeof v !== "number" || !Number.isFinite(v) || v < 0
      )
    ) {
      return NextResponse.json(
        { error: "Invalid workload. Provide valid inputs and exactly 24 non-negative traffic values." },
        { status: 400 }
      );
    }

    // On-demand IaaS: cheapest VM configuration for each hour.
    const iaasHourly = traffic.map(calculateIaaS);
    const onDemandCompute = iaasHourly.reduce(
      (sum, item) => sum + item.cost, 0
    ) * 30;

    // Reserved IaaS: peak capacity reserved for all 720 hours.
    const peakIaaS = calculateIaaS(Math.max(...traffic));
    const reservedCompute =
      peakIaaS.count * peakIaaS.price * HOURS_MONTH * 0.60;

    // PaaS: desired instance count for each hour.
    const desired = traffic.map((rps: number) =>
      required(rps, RATE.paas.capacity)
    );

    // Scale-up requests take one hour to become available.
    // Minimum one instance is available at all times.
    const actual = desired.map((_: number, hour: number) =>
      hour === 0 ? 1 : Math.max(1, desired[hour - 1])
    );

    const breachHours = traffic.filter(
      (rps: number, hour: number) =>
        rps > actual[hour] * RATE.paas.capacity * UTILISATION
    ).length;

    const scaledInstanceHours = actual.reduce(
      (sum: number, count: number) => sum + count, 0
    );

    const peakInstances = Math.max(...desired);
    const fixedInstanceHours = peakInstances * 24;
    const paasDailyCompute = scaledInstanceHours * RATE.paas.price;

    const storageCost = storageGB * RATE.storage;
    const transferCost = dataOutGB * RATE.transfer;

    const costs = [
      {
        model: "On-demand IaaS",
        compute: onDemandCompute,
      },
      {
        model: "Reserved IaaS",
        compute: reservedCompute,
      },
      {
        model: "PaaS",
        compute: paasDailyCompute * 30,
      },
      {
        model: "SaaS",
        compute: users * RATE.saas,
      },
      {
        model: "On-premise",
        compute: 240000 / 36 + 3000,
      },
    ].map((item) => ({
      ...item,
      storage: storageCost,
      transfer: transferCost,
      total: item.compute + storageCost + transferCost,
    }));

    const fixedDailyCompute =
      fixedInstanceHours * RATE.paas.price;

    return NextResponse.json({
      success: true,
      parameters: {
        targetUtilisation: UTILISATION,
        minimumInstances: 1,
        scaleUpDelayHours: 1,
        monthHours: HOURS_MONTH,
      },
      recommendation: {
        serviceModel: body.osControl ? "IaaS" : "PaaS",
        deploymentModel: body.campusData ? "Private Cloud" : "Public Cloud",
      },
      costs,
      elasticity: {
        hourly: traffic.map((requests: number, hour: number) => ({
          hour,
          requests,
          desiredInstances: desired[hour],
          availableInstances: actual[hour],
        })),
        peakInstances,
        scaledInstanceHours,
        fixedInstanceHours,
        wastePercentage: Math.round(
          (1 - scaledInstanceHours / fixedInstanceHours) * 100
        ),
        savingsPerDay: fixedDailyCompute - paasDailyCompute,
        slaBreachHours: breachHours,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request." },
      { status: 400 }
    );
  }
}
