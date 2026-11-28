import { AccessDenied } from "@/components/access-denied";
import { ActionButton } from "@/components/action-button";
import { MutationForm } from "@/components/mutation-form";
import { OwnerInventory, OwnerShell } from "@/components/owner-ui";
import { getOwnerHomestays, getOwnerHomestayStaff } from "@/lib/api";
import { flashFromSearchParams, FlashSearchParams } from "@/lib/flash";
import { canAccess, getCurrentUser } from "@/lib/rbac";
import { createHomestayInlineAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function OwnerManagePage({ searchParams }: { searchParams: Promise<FlashSearchParams> }) {
  const user = await getCurrentUser();
  const flash = flashFromSearchParams(await searchParams);
  const allowed = ["OWNER"] as const;

  if (user.authorizationError) return <AccessDenied description={user.authorizationError} />;
  if (!canAccess(user.role, [...allowed])) {
    return <AccessDenied description="Trang quản lý homestay, phòng, hình ảnh và dịch vụ chỉ dành cho Owner." />;
  }

  const homestays = await getOwnerHomestays("OWNER");
  const staffEntries = await Promise.all(
    homestays.map(async (homestay) => [homestay.id, await getOwnerHomestayStaff(homestay.id, "OWNER").catch(() => [])] as const)
  );
  const staffByHomestay = Object.fromEntries(staffEntries);

  return (
    <OwnerShell title="Quản lý homestay, phòng, giá và dịch vụ" description="Tạo homestay, thêm phòng, cập nhật dịch vụ đi kèm, hình ảnh và giá theo ngày. Các thao tác ngừng bán chỉ đổi trạng thái, không xóa dữ liệu." flash={flash}>
      <section>
        <MutationForm action={createHomestayInlineAction} className="card p-6 md:p-8" resetOnSuccess>
          <p className="eyebrow">Homestay</p>
          <h2 className="mt-2 font-heading text-2xl text-ink">Thêm homestay</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
            Tạo hồ sơ homestay trước. Sau khi homestay xuất hiện trong danh sách bên dưới, mở từng homestay để thêm phòng, giá phòng cố định và dịch vụ.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-ink-soft">
              Tên homestay
              <input className="field" name="name" placeholder="Ví dụ: Nhà vườn núi Bà Đen" required />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink-soft">
              Loại hình
              <select className="field" name="type" defaultValue="Phòng">
                <option>Phòng</option>
                <option>Lều</option>
                <option>Nhà nguyên căn</option>
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink-soft">
              Vị trí
              <input className="field" name="location" placeholder="Ví dụ: Xã Thạnh Tân, Tây Ninh" required />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink-soft">
              URL hình ảnh chính
              <input className="field" name="imageUrl" type="url" placeholder="https://..." required />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink-soft">
              Giá khởi điểm tạm
              <input className="field" name="priceFrom" type="number" min="0" placeholder="Ví dụ: 470000" required />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink-soft">
              Sức chứa tạm
              <input className="field" name="capacity" type="number" min="1" placeholder="Ví dụ: 4" required />
            </label>
            <label className="grid gap-2 text-sm font-semibold text-ink-soft md:col-span-2">
              Mô tả
              <textarea className="field min-h-24" name="description" placeholder="Mô tả ngắn về không gian, vị trí và trải nghiệm lưu trú" required />
            </label>
            <div className="rounded-xl bg-sand p-4 text-sm leading-6 text-muted md:col-span-2">
              Giá khởi điểm và sức chứa tạm chỉ dùng khi homestay chưa có phòng. Khi đã thêm phòng, hãy dùng nút đồng bộ trong từng homestay để lấy giá thấp nhất và tổng sức chứa từ phòng đang bán.
            </div>
            <ActionButton className="btn-primary w-full md:col-span-2" pendingLabel="Đang tạo...">Tạo homestay</ActionButton>
          </div>
        </MutationForm>
      </section>

      <section className="mt-8">
        <div className="mb-4 flex flex-col justify-between gap-2 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Tài sản đang quản lý</p>
            <h2 className="mt-2 font-heading text-3xl text-ink">Danh sách homestay</h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-muted">Ảnh, bảng giá theo ngày, trạng thái bán phòng và dịch vụ được chỉnh trong từng homestay bên dưới.</p>
        </div>
        <OwnerInventory homestays={homestays} staffByHomestay={staffByHomestay} />
      </section>
    </OwnerShell>
  );
}
