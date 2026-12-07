import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import RevenueEntry from "@/models/RevenueEntry";
import {
  getLastWeekRange,
  getThisWeekRange,
  getTodayRange,
  getYesterdayRange,
} from "@/lib/date-ranges";

async function sumRevenueInRange(start: Date, end: Date): Promise<number> {
  const result = await RevenueEntry.aggregate([
    {
      $match: {
        createdAt: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: "$amount" },
      },
    },
  ]);

  return result[0]?.total ?? 0;
}

export async function getAdminDashboardStats() {
  await connectToDatabase();

  const now = new Date();
  const todayRange = getTodayRange(now);
  const yesterdayRange = getYesterdayRange(now);
  const thisWeekRange = getThisWeekRange(now);
  const lastWeekRange = getLastWeekRange(now);

  const [
    totalOrders,
    pendingOrders,
    inProgressOrders,
    deliveredOrders,
    cancelledOrRejectedOrders,
    returnRequests,
    todayRevenue,
    yesterdayRevenue,
    thisWeekRevenue,
    lastWeekRevenue,
    totalRevenueAgg,
    totalProducts,
    totalCustomers,
    lowStockProducts,
    recentOrders,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ status: "PENDING" }),
    Order.countDocuments({ status: { $in: ["CONFIRMED", "SHIPPED"] } }),
    Order.countDocuments({ status: "DELIVERED" }),
    Order.countDocuments({ status: { $in: ["CANCELLED", "REJECTED"] } }),
    Order.countDocuments({ status: "RETURN_REQUESTED" }),
    sumRevenueInRange(todayRange.start, new Date(todayRange.end.getTime() + 1)),
    sumRevenueInRange(yesterdayRange.start, yesterdayRange.end),
    sumRevenueInRange(
      thisWeekRange.start,
      new Date(thisWeekRange.end.getTime() + 1)
    ),
    sumRevenueInRange(lastWeekRange.start, lastWeekRange.end),
    RevenueEntry.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(6)
      .select("name stock category price")
      .lean(),
    Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .select("orderNumber total status createdAt user items")
      .lean(),
  ]);

  return {
    orders: {
      total: totalOrders,
      pending: pendingOrders,
      inProgress: inProgressOrders,
      delivered: deliveredOrders,
      cancelledOrRejected: cancelledOrRejectedOrders,
      returnRequests,
    },
    revenue: {
      today: todayRevenue,
      yesterday: yesterdayRevenue,
      thisWeek: thisWeekRevenue,
      lastWeek: lastWeekRevenue,
      total: totalRevenueAgg[0]?.total ?? 0,
    },
    catalog: {
      totalProducts,
      totalCustomers,
    },
    lowStockProducts: lowStockProducts.map((p) => ({
      _id: p._id.toString(),
      name: p.name,
      stock: p.stock,
      category: p.category,
      price: p.price,
    })),
    recentOrders: recentOrders.map((o) => {
      const u = o.user as unknown as { name?: string; email?: string } | null;
      return {
        _id: o._id.toString(),
        orderNumber: o.orderNumber,
        customerName: u?.name || "Customer",
        customerEmail: u?.email || "",
        itemsCount: o.items.length,
        total: o.total,
        status: o.status,
        createdAt: new Date(o.createdAt).toISOString(),
      };
    }),
  };
}
