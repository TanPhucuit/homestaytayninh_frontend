import type { ReactNode } from "react";
import { ActionButton } from "./action-button";
import { BedDouble, CircleCheckBig, ClipboardList, House, Wallet } from "lucide-react";
import { BookingCard, PageShell, StatTile, StatusBadge } from "./customer-ui";
import { ConfirmActionButton } from "./confirm-action-button";
import { FlashMessage } from "./feedback-state";
import { MutationForm } from "./mutation-form";
import { Booking, Homestay, UserProfile } from "@/lib/types";
import { money } from "@/lib/api";
import { FlashState } from "@/lib/flash";
import {
  assignStaffInlineAction,
  createImageInlineAction,
  createRoomRateInlineAction,
  updateHomestayInlineAction,
  unassignStaffInlineAction,
  updateOwnerBookingStatusInlineAction,
  updateRoomInlineAction,
  updateServiceInlineAction
} from "@/app/owner/actions";
import { OwnerRoomCreateForm } from "./owner-room-create-form";
import { OwnerAddOnServiceCreateForm, OwnerIncludedServiceCreateForm } from "./owner-service-create-forms";

export function OwnerShell({ title, description, flash, children }: { title: string; description: string; flash?: FlashState | null; children: ReactNode }) {
  return (
    <PageShell eyebrow="Vận hành homestay" title={title} description={description}>
      <div className="mb-5">
        <FlashMessage flash={flash} />
      </div>
      {children}
    </PageShell>
  );
}

export function OwnerStats({ homestays, bookings }: { homestays: Homestay[]; bookings: Booking[] }) {
  const paidRevenue = bookings.reduce((sum, booking) => sum + (booking.payment?.status === "PAID" ? booking.grandTotal : 0), 0);
  const inStay = bookings.filter((booking) => booking.status === "IN_STAY").length;
  const completed = bookings.filter((booking) => booking.status === "COMPLETED").length;
  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <StatTile highlight icon={Wallet} label="Doanh thu đã thanh toán" value={money(paidRevenue)} />
      <StatTile icon={House} label="Homestay" value={homestays.length} />
      <StatTile icon={ClipboardList} label="Booking" value={bookings.length} />
      <StatTile icon={BedDouble} label="Đang trải nghiệm" value={inStay} />
      <StatTile icon={CircleCheckBig} label="Hoàn thành" value={completed} />
    </section>
  );
}

export function OwnerBookingFilters({
  keyword,
  status,
  checkInFrom,
  checkInTo
}: {
  keyword?: string;
  status?: string;
  checkInFrom?: string;
  checkInTo?: string;
}) {
  return (
    <form className="mb-5 grid gap-3 rounded-2xl border border-line-soft bg-white p-4 shadow-card lg:grid-cols-[1fr_180px_170px_170px_auto]" method="get">
      <input className="field" name="q" defaultValue={keyword ?? ""} placeholder="Tìm mã booking, khách, SĐT" />
      <select className="field" name="status" defaultValue={status ?? ""}>
        <option value="">Tất cả trạng thái</option>
        <option value="PENDING">Chờ xác nhận</option>
        <option value="CONFIRMED">Đã xác nhận</option>
        <option value="IN_STAY">Đang trải nghiệm</option>
        <option value="COMPLETED">Đã hoàn thành</option>
        <option value="CANCELLED">Đã hủy</option>
      </select>
      <input className="field" name="checkInFrom" defaultValue={checkInFrom ?? ""} type="date" aria-label="Check-in từ ngày" />
      <input className="field" name="checkInTo" defaultValue={checkInTo ?? ""} type="date" aria-label="Check-in đến ngày" />
      <div className="flex gap-2">
        <button className="btn-primary flex-1 lg:flex-none" type="submit">Lọc</button>
        <a className="btn-secondary flex-1 lg:flex-none" href="/owner">Xóa</a>
      </div>
    </form>
  );
}

export function OwnerBookingOps({ bookings, homestays }: { bookings: Booking[]; homestays: Homestay[] }) {
  const homestayById = new Map(homestays.map((homestay) => [homestay.id, homestay]));
  const nextActions: Partial<Record<Booking["status"], Array<{ label: string; status: Booking["status"] }>>> = {
    PENDING: [{ label: "Xác nhận", status: "CONFIRMED" }, { label: "Từ chối", status: "CANCELLED" }],
    CONFIRMED: [{ label: "Check-in", status: "IN_STAY" }, { label: "Hủy", status: "CANCELLED" }],
    IN_STAY: [{ label: "Check-out", status: "COMPLETED" }]
  };
  const confirmMessages: Partial<Record<Booking["status"], string>> = {
    CONFIRMED: "Xác nhận booking này? Sau khi xác nhận, khách sẽ thấy đơn ở nhóm sắp tới.",
    COMPLETED: "Xác nhận check-out và chuyển booking sang đã hoàn thành?",
    CANCELLED: "Xác nhận hủy hoặc từ chối booking này?"
  };
  const actionableBookings = bookings.filter((booking) => nextActions[booking.status]?.length);

  return (
    <section className="space-y-4">
      {actionableBookings.length ? actionableBookings.map((booking) => (
        <div className="card p-5" key={booking.id}>
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
            <div>
              <StatusBadge status={booking.status} />
              <h3 className="mt-3 font-heading text-2xl text-ink">{homestayById.get(booking.homestayId)?.name ?? booking.homestayId}</h3>
              <p className="mt-1 text-sm text-muted">{booking.guestName} · {booking.checkIn} → {booking.checkOut} · {money(booking.grandTotal)}</p>
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap">
              {(nextActions[booking.status] ?? []).map((item) => (
                <MutationForm action={updateOwnerBookingStatusInlineAction} key={item.status}>
                  <input type="hidden" name="bookingId" value={booking.id} />
                  <input type="hidden" name="status" value={item.status} />
                  {confirmMessages[item.status] ? (
                    <ConfirmActionButton className={item.status === "CANCELLED" ? "btn-secondary" : "btn-primary"} message={confirmMessages[item.status] ?? ""} pendingLabel="Đang cập nhật...">{item.label}</ConfirmActionButton>
                  ) : (
                    <ActionButton className="btn-primary" pendingLabel="Đang cập nhật...">{item.label}</ActionButton>
                  )}
                </MutationForm>
              ))}
            </div>
          </div>
        </div>
      )) : (
        <div className="rounded-2xl border border-dashed border-line bg-white/70 p-8 text-muted">Không có booking cần thao tác ngay.</div>
      )}
    </section>
  );
}

export function OwnerBookingHistory({ bookings, homestays }: { bookings: Booking[]; homestays: Homestay[] }) {
  const homestayById = new Map(homestays.map((homestay) => [homestay.id, homestay]));

  return (
    <section className="grid gap-3">
      {bookings.length ? bookings.map((booking) => {
        const homestay = homestayById.get(booking.homestayId);
        const roomSummary = booking.rooms?.length
          ? booking.rooms.map((room) => room.name).join(", ")
          : booking.roomId;

        return (
          <article className="rounded-2xl border border-line-soft bg-white p-4 shadow-card" key={booking.id}>
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={booking.status} />
                  <span className="rounded-full bg-sand-deep px-3 py-1 text-xs font-bold text-ink-muted">{booking.id}</span>
                </div>
                <h3 className="mt-3 font-heading text-2xl text-ink">{homestay?.name ?? booking.homestayId}</h3>
                <p className="mt-1 text-sm leading-6 text-muted">
                  {booking.guestName} · {booking.guestPhone} · {booking.checkIn} → {booking.checkOut}
                </p>
                <p className="mt-1 text-sm font-semibold text-leaf">{roomSummary}</p>
              </div>
              <div className="flex flex-col gap-2 text-left lg:items-end lg:text-right">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-subtle">Tổng hóa đơn</p>
                <p className="font-heading text-2xl font-bold text-leaf">{money(booking.grandTotal)}</p>
                <a className="btn-secondary w-full justify-center lg:w-auto" href={`/bookings/${booking.id}`}>Xem chi tiết</a>
              </div>
            </div>
          </article>
        );
      }) : (
        <div className="rounded-2xl border border-dashed border-line bg-white/70 p-8 text-muted">
          Chưa có booking đã hoàn thành hoặc đã hủy theo bộ lọc hiện tại.
        </div>
      )}
    </section>
  );
}

function inventoryTotals(homestay: Homestay) {
  const activeRooms = homestay.rooms.filter((room) => room.active !== false);
  if (!activeRooms.length) {
    return {
      activeRooms,
      priceFrom: homestay.priceFrom,
      capacity: homestay.capacity,
      source: "fallback" as const
    };
  }

  return {
    activeRooms,
    priceFrom: Math.min(...activeRooms.map((room) => room.pricePerNight)),
    capacity: activeRooms.reduce((sum, room) => sum + room.capacity * Math.max(1, room.totalUnits || 1), 0),
    source: "rooms" as const
  };
}

function OwnerStaffPanel({ homestayId, staff }: { homestayId: string; staff: UserProfile[] }) {
  return (
    <details className="mt-4 rounded-2xl border border-line-soft bg-white p-4">
      <summary className="cursor-pointer font-bold text-leaf">Nhân viên phụ trách ({staff.length})</summary>
      <p className="mt-3 text-sm leading-6 text-muted">
        Nhân viên được gán sẽ xử lý đơn, check-in, check-out, đặt hộ và gọi dịch vụ cho homestay này. Chỉ gán được tài khoản có vai trò Owner Staff do quản trị viên tạo; nhập đúng email đăng nhập của nhân viên.
      </p>
      {staff.length ? (
        <ul className="mt-4 grid gap-2">
          {staff.map((member) => (
            <li className="flex flex-col justify-between gap-3 rounded-xl bg-sand px-4 py-3 sm:flex-row sm:items-center" key={member.id}>
              <span className="min-w-0">
                <span className="block font-semibold text-ink">{member.name}</span>
                <span className="block break-all text-sm text-muted">{member.email}</span>
              </span>
              <MutationForm action={unassignStaffInlineAction}>
                <input type="hidden" name="homestayId" value={homestayId} />
                <input type="hidden" name="staffId" value={member.id} />
                <ConfirmActionButton className="btn-secondary min-h-10 px-4 text-sm" message={`Gỡ ${member.name} khỏi homestay này? Nhân viên sẽ không còn xem và xử lý được đơn của homestay.`} pendingLabel="Đang gỡ...">
                  Gỡ
                </ConfirmActionButton>
              </MutationForm>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl bg-leaf-soft p-4 text-sm text-muted">Chưa có nhân viên nào được gán cho homestay này.</p>
      )}
      <MutationForm action={assignStaffInlineAction} className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end" resetOnSuccess>
        <input type="hidden" name="homestayId" value={homestayId} />
        <label className="grid gap-2 text-sm font-semibold text-ink-soft">
          Email nhân viên
          <input className="field" name="email" type="email" placeholder="nhanvien@gmail.com" autoComplete="off" required />
        </label>
        <ActionButton className="btn-primary" pendingLabel="Đang gán...">Gán nhân viên</ActionButton>
      </MutationForm>
    </details>
  );
}

export function OwnerInventory({ homestays, staffByHomestay = {} }: { homestays: Homestay[]; staffByHomestay?: Record<string, UserProfile[]> }) {
  return (
    <section className="grid gap-5">
      {homestays.map((homestay) => {
        const totals = inventoryTotals(homestay);
        const includedServices = Array.from(
          new Map([...homestay.includedServices, ...homestay.services.filter((service) => service.included)].map((service) => [service.id, service])).values()
        );
        const addOnServices = homestay.services.filter((service) => !service.included);

        return (
          <article className="card p-6" key={homestay.id}>
            <div className="flex flex-col justify-between gap-4 lg:flex-row">
              <div className="min-w-0">
                <p className="eyebrow">{homestay.type}</p>
                <h2 className="mt-1 font-heading text-3xl text-ink">{homestay.name}</h2>
                <p className="mt-2 text-sm text-muted">{homestay.location}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-sand px-4 py-3">
                    <p className="text-xs font-bold uppercase text-subtle">Giá hiển thị</p>
                    <p className="mt-1 font-bold text-leaf">{money(totals.priceFrom)}</p>
                  </div>
                  <div className="rounded-xl bg-sand px-4 py-3">
                    <p className="text-xs font-bold uppercase text-subtle">Sức chứa hiển thị</p>
                    <p className="mt-1 font-bold text-leaf">{totals.capacity} khách</p>
                  </div>
                  <div className="rounded-xl bg-sand px-4 py-3">
                    <p className="text-xs font-bold uppercase text-subtle">Phòng đang bán</p>
                    <p className="mt-1 font-bold text-leaf">{totals.activeRooms.length} loại</p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-5 text-muted">
                  {totals.source === "rooms"
                    ? "Giá và sức chứa được hệ thống tự đồng bộ từ phòng đang bán sau mỗi lần thêm hoặc lưu phòng."
                    : "Homestay chưa có phòng đang bán, hệ thống đang dùng giá và sức chứa tạm của homestay."}
                </p>
              </div>
              <div className="h-32 w-full shrink-0 rounded-2xl bg-sand-deep bg-cover bg-center lg:w-52" style={{ backgroundImage: `url(${homestay.imageUrl})` }} aria-label={homestay.name} />
            </div>

            <details className="mt-5 rounded-2xl border border-line-soft bg-sand p-4">
              <summary className="cursor-pointer font-bold text-leaf">Thông tin homestay</summary>
              <MutationForm action={updateHomestayInlineAction} className="mt-4 grid gap-4 md:grid-cols-2">
                <input type="hidden" name="homestayId" value={homestay.id} />
                <label className="grid gap-2 text-sm font-semibold text-ink-soft">
                  Tên homestay
                  <input className="field" name="name" defaultValue={homestay.name} required />
                </label>
                <label className="grid gap-2 text-sm font-semibold text-ink-soft">
                  Loại hình
                  <select className="field" name="type" defaultValue={homestay.type}>
                    <option>Phòng</option>
                    <option>Lều</option>
                    <option>Nhà nguyên căn</option>
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-semibold text-ink-soft">
                  Vị trí
                  <input className="field" name="location" defaultValue={homestay.location} required />
                </label>
                <label className="grid gap-2 text-sm font-semibold text-ink-soft">
                  URL hình ảnh chính
                  <input className="field" name="imageUrl" type="url" defaultValue={homestay.imageUrl} required />
                </label>
                {totals.source === "rooms" ? (
                  <>
                    <input type="hidden" name="priceFrom" value={homestay.priceFrom} />
                    <input type="hidden" name="capacity" value={homestay.capacity} />
                    <div className="rounded-xl bg-white px-4 py-3 text-sm">
                      <p className="font-semibold text-ink-soft">Giá khởi điểm tự đồng bộ</p>
                      <p className="mt-1 font-bold text-leaf">{money(homestay.priceFrom)}</p>
                    </div>
                    <div className="rounded-xl bg-white px-4 py-3 text-sm">
                      <p className="font-semibold text-ink-soft">Sức chứa tự đồng bộ</p>
                      <p className="mt-1 font-bold text-leaf">{homestay.capacity} khách</p>
                    </div>
                  </>
                ) : (
                  <>
                    <label className="grid gap-2 text-sm font-semibold text-ink-soft">
                      Giá khởi điểm tạm
                      <input className="field" name="priceFrom" type="number" min="0" defaultValue={homestay.priceFrom} required />
                    </label>
                    <label className="grid gap-2 text-sm font-semibold text-ink-soft">
                      Sức chứa tạm
                      <input className="field" name="capacity" type="number" min="1" defaultValue={homestay.capacity} required />
                    </label>
                  </>
                )}
                <label className="grid gap-2 text-sm font-semibold text-ink-soft md:col-span-2">
                  Mô tả
                  <textarea className="field min-h-24" name="description" defaultValue={homestay.description} required />
                </label>
                <ActionButton className="btn-primary w-full md:col-span-2" pendingLabel="Đang lưu...">Lưu homestay</ActionButton>
              </MutationForm>
            </details>

            <details className="mt-4 rounded-2xl border border-line-soft bg-white p-4">
              <summary className="cursor-pointer font-bold text-leaf">Ảnh</summary>
              <MutationForm action={createImageInlineAction} className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_120px_auto]" resetOnSuccess>
                <input type="hidden" name="homestayId" value={homestay.id} />
                <label className="grid gap-2 text-sm font-semibold text-ink-soft">
                  URL hình ảnh mới
                  <input className="field" name="url" type="url" placeholder="https://..." required />
                </label>
                <label className="grid gap-2 text-sm font-semibold text-ink-soft">
                  Mô tả ảnh
                  <input className="field" name="alt" placeholder="Ví dụ: Sân vườn buổi sáng" />
                </label>
                <label className="grid gap-2 text-sm font-semibold text-ink-soft">
                  Thứ tự
                  <input className="field" name="position" type="number" min="0" defaultValue="1" />
                </label>
                <ActionButton className="btn-secondary w-full self-end" pendingLabel="Đang thêm...">Thêm ảnh</ActionButton>
              </MutationForm>
            </details>

            <OwnerStaffPanel homestayId={homestay.id} staff={staffByHomestay[homestay.id] ?? []} />

            <div className="mt-5 grid gap-4 xl:grid-cols-2">
              <details className="rounded-2xl border border-line-soft bg-white p-4">
                <summary className="cursor-pointer font-bold text-leaf">Phòng và giá cố định</summary>
                <OwnerRoomCreateForm homestayId={homestay.id} />

                <div className="mt-5 space-y-3">
                  <h3 className="font-bold text-ink">Phòng hiện có</h3>
                  {homestay.rooms.length ? homestay.rooms.map((room) => (
                    <div className="rounded-xl bg-sand p-4 text-sm" key={room.id}>
                      <MutationForm action={updateRoomInlineAction} className="grid gap-4 md:grid-cols-2">
                        <input type="hidden" name="homestayId" value={homestay.id} />
                        <input type="hidden" name="roomId" value={room.id} />
                        <label className="grid gap-2 font-semibold text-ink-soft">
                          Tên phòng/căn
                          <input className="field" name="name" defaultValue={room.name} required />
                        </label>
                        <label className="grid gap-2 font-semibold text-ink-soft">
                          Loại phòng/căn
                          <input className="field" name="roomType" defaultValue={room.roomType} required />
                        </label>
                        <label className="grid gap-2 font-semibold text-ink-soft md:col-span-2">
                          URL ảnh phòng
                          <input className="field" name="imageUrl" type="url" defaultValue={room.imageUrl ?? ""} placeholder="https://..." />
                        </label>
                        <label className="grid gap-2 font-semibold text-ink-soft">
                          Giá cố định/đêm
                          <input className="field" name="pricePerNight" type="number" min="1" step="1000" defaultValue={room.pricePerNight} required />
                        </label>
                        <label className="grid gap-2 font-semibold text-ink-soft">
                          Sức chứa mỗi phòng/căn
                          <input className="field" name="capacity" type="number" min="1" defaultValue={room.capacity} required />
                        </label>
                        <label className="grid gap-2 font-semibold text-ink-soft">
                          Số lượng phòng/căn cùng loại
                          <input className="field" name="totalUnits" type="number" min="1" defaultValue={room.totalUnits} required />
                        </label>
                        <label className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 font-semibold text-ink-soft">
                          <input name="active" type="checkbox" defaultChecked={room.active} /> {room.active ? "Đang bán" : "Đang ngừng bán"}
                        </label>
                        <ConfirmActionButton className="btn-secondary w-full md:col-span-2" message={room.active ? "Nếu bỏ chọn Đang bán, phòng sẽ được ngừng bán nhưng không bị xóa. Tiếp tục?" : "Phục hồi phòng này để khách có thể đặt lại?"} pendingLabel="Đang lưu...">Lưu phòng</ConfirmActionButton>
                      </MutationForm>
                      <MutationForm action={createRoomRateInlineAction} className="mt-4 grid gap-3 rounded-xl border border-line-soft bg-white p-4 md:grid-cols-[1fr_1fr_1fr_auto]" resetOnSuccess>
                        <input type="hidden" name="homestayId" value={homestay.id} />
                        <input type="hidden" name="roomId" value={room.id} />
                        <label className="grid gap-2 font-semibold text-ink-soft">
                          Từ ngày
                          <input className="field" name="startDate" type="date" required />
                        </label>
                        <label className="grid gap-2 font-semibold text-ink-soft">
                          Đến ngày
                          <input className="field" name="endDate" type="date" required />
                        </label>
                        <label className="grid gap-2 font-semibold text-ink-soft">
                          Giá theo ngày
                          <input className="field" name="pricePerNight" type="number" min="1" step="1000" placeholder="Ví dụ: 550000" required />
                        </label>
                        <ActionButton className="btn-secondary w-full self-end" pendingLabel="Đang thêm giá...">Thêm giá</ActionButton>
                      </MutationForm>
                    </div>
                  )) : (
                    <p className="rounded-xl bg-sand p-4 text-sm text-muted">Homestay này chưa có phòng. Thêm phòng ở form phía trên.</p>
                  )}
                </div>
              </details>

              <details className="rounded-2xl border border-line-soft bg-white p-4">
                <summary className="cursor-pointer font-bold text-leaf">Dịch vụ</summary>
                <div className="mt-4 grid gap-4">
                  <OwnerAddOnServiceCreateForm homestayId={homestay.id} />
                  <OwnerIncludedServiceCreateForm homestayId={homestay.id} />

                  <div className="space-y-3">
                    <h3 className="font-bold text-ink">Dịch vụ bổ sung khách có thể đặt thêm</h3>
                    {addOnServices.length ? addOnServices.map((service) => (
                      <MutationForm action={updateServiceInlineAction} className="grid gap-3 rounded-xl bg-sand p-4 text-sm" key={service.id}>
                        <input type="hidden" name="homestayId" value={homestay.id} />
                        <input type="hidden" name="serviceId" value={service.id} />
                        <input type="hidden" name="included" value="off" />
                        <label className="grid gap-2 font-semibold text-ink-soft">
                          Tên dịch vụ
                          <input className="field" name="name" defaultValue={service.name} required />
                        </label>
                        <label className="grid gap-2 font-semibold text-ink-soft">
                          Mô tả
                          <textarea className="field min-h-16" name="description" defaultValue={service.description ?? ""} />
                        </label>
                        <label className="grid gap-2 font-semibold text-ink-soft">
                          Đơn giá
                          <input className="field" name="unitPrice" type="number" min="0" defaultValue={service.unitPrice} required />
                        </label>
                        <label className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 font-semibold text-ink-soft">
                          <input name="active" type="checkbox" defaultChecked={service.active} /> {service.active ? "Đang bán" : "Đang ngừng bán"}
                        </label>
                        <ConfirmActionButton className="btn-secondary w-full" message={service.active ? "Nếu bỏ chọn Đang bán, dịch vụ sẽ được ngừng bán nhưng không bị xóa. Tiếp tục?" : "Phục hồi dịch vụ này để khách có thể đặt lại?"} pendingLabel="Đang lưu...">Lưu dịch vụ bổ sung</ConfirmActionButton>
                      </MutationForm>
                    )) : (
                      <p className="rounded-xl bg-sand p-4 text-sm text-muted">Chưa có dịch vụ bổ sung.</p>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-bold text-ink">Dịch vụ đã bao gồm trong giá phòng</h3>
                    {includedServices.length ? includedServices.map((service) => (
                      <MutationForm action={updateServiceInlineAction} className="grid gap-3 rounded-xl border border-leaf-soft bg-leaf-soft p-4 text-sm" key={service.id}>
                        <input type="hidden" name="homestayId" value={homestay.id} />
                        <input type="hidden" name="serviceId" value={service.id} />
                        <input type="hidden" name="included" value="on" />
                        <input type="hidden" name="unitPrice" value={service.unitPrice} />
                        <label className="grid gap-2 font-semibold text-ink-soft">
                          Tên dịch vụ
                          <input className="field" name="name" defaultValue={service.name} required />
                        </label>
                        <label className="grid gap-2 font-semibold text-ink-soft">
                          Mô tả
                          <textarea className="field min-h-16" name="description" defaultValue={service.description ?? ""} />
                        </label>
                        <label className="flex items-center gap-2 rounded-xl bg-white px-3 py-2 font-semibold text-ink-soft">
                          <input name="active" type="checkbox" defaultChecked={service.active} /> {service.active ? "Đang hiển thị" : "Đang ẩn"}
                        </label>
                        <ConfirmActionButton className="btn-secondary w-full" message={service.active ? "Ẩn dịch vụ đã bao gồm này khỏi phần hiển thị? Dữ liệu booking cũ không bị xóa." : "Hiển thị lại dịch vụ đã bao gồm này?"} pendingLabel="Đang lưu...">Lưu dịch vụ đã bao gồm</ConfirmActionButton>
                      </MutationForm>
                    )) : (
                      <p className="rounded-xl bg-leaf-soft p-4 text-sm text-muted">Chưa có dịch vụ đã bao gồm.</p>
                    )}
                  </div>
                </div>
              </details>
            </div>
          </article>
        );
      })}
    </section>
  );
}

export function BookingListPreview({ bookings, homestays }: { bookings: Booking[]; homestays: Homestay[] }) {
  const homestayById = new Map(homestays.map((homestay) => [homestay.id, homestay]));
  return (
    <div className="grid gap-4">
      {bookings.slice(0, 5).map((booking) => <BookingCard booking={booking} homestay={homestayById.get(booking.homestayId)} key={booking.id} />)}
    </div>
  );
}
