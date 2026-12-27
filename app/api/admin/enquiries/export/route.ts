import { NextResponse } from "next/server";
import { sanitizeCsvCell } from "@/lib/security";
import { requireAdminSession } from "@/services/auth-service";
import { getEnquiries } from "@/services/data-service";

export async function GET() {
  try {
    await requireAdminSession();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const enquiries = await getEnquiries();
    const header = [
      "ID",
      "Type",
      "Created At",
      "Status",
      "Customer Type",
      "Company",
      "Full Name",
      "Mobile",
      "Email",
      "Product Requirement",
      "Quantity",
      "Project Location",
      "Expected Delivery",
      "Message",
      "Admin Notes",
      "Source Page",
    ];
    const rows = enquiries.map((e) =>
      [
        e.id,
        e.enquiry_type,
        e.created_at,
        e.status,
        e.customer_type ?? "",
        e.company_name ?? "",
        e.full_name,
        e.mobile,
        e.email ?? "",
        e.product_name,
        e.quantity ?? "",
        e.project_location ?? "",
        e.expected_delivery_date ?? "",
        e.message,
        e.admin_notes ?? "",
        e.source_page ?? "",
      ]
        .map(sanitizeCsvCell)
        .join(",")
    );

    const csv = [header.map(sanitizeCsvCell).join(","), ...rows].join("\r\n");

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="trilochan-rcc-enquiries.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to export enquiries." },
      { status: 500 }
    );
  }
}
