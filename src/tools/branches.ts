import type { Branch } from "../types.js";

const MOCK_BRANCHES: Branch[] = [
  {
    id: "b001",
    name: "สำนักงานใหญ่ กรุงเทพฯ",
    region: "กรุงเทพฯ",
    address: "วัดธรรมมงคล ซ.ปุณณวิถี สุขุมวิท 101",
    phone: "02-311-3456",
  },
  {
    id: "b002",
    name: "สาขาเชียงใหม่",
    region: "ภาคเหนือ",
    address: "วัดป่าดาราภิรมย์ อ.แม่ริม จ.เชียงใหม่",
    phone: "053-123-456",
  },
  {
    id: "b003",
    name: "สาขาขอนแก่น",
    region: "ภาคอีสาน",
    address: "วัดศรีจันทร์ อ.เมือง จ.ขอนแก่น",
    phone: "043-234-567",
  },
  {
    id: "b004",
    name: "สาขาสุราษฎร์ธานี",
    region: "ภาคใต้",
    address: "วัดพระบรมธาตุไชยา อ.ไชยา จ.สุราษฎร์ธานี",
    phone: "077-345-678",
  },
  {
    id: "b005",
    name: "สาขาชลบุรี",
    region: "ภาคตะวันออก",
    address: "วัดญาณสังวรารามวรมหาวิหาร อ.บางละมุง จ.ชลบุรี",
    phone: "038-456-789",
  },
];

export function listBranches(region?: string): Branch[] {
  if (region) {
    return MOCK_BRANCHES.filter(
      (b) => b.region.includes(region) || b.name.includes(region)
    );
  }
  return MOCK_BRANCHES;
}
