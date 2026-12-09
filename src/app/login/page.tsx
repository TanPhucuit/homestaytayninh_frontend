import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { AuthLayout, Divider, GoogleButton } from "@/components/auth-layout";

const demoAccounts = [
  { role: "Customer", email: "demo@gmail.com", note: "Đặt phòng và theo dõi booking" },
  { role: "Owner", email: "ownerdemo@gmail.com", note: "Quản lý homestay, phòng, dịch vụ" },
  { role: "Owner Staff", email: "ownerstaff.demo@homestay.local", note: "Vận hành booking, đặt hộ khách" },
  { role: "Staff", email: "staff.demo@homestay.local", note: "CMS nội dung, kiểm soát người dùng" },
  { role: "Admin", email: "admindemo@gmail.com", note: "Thống kê, tài khoản, phân quyền" }
];

function errorMessage(error?: string) {
  if (error === "api_env") return "Hệ thống đăng nhập chưa sẵn sàng. Vui lòng thử lại sau.";
  if (error === "google_env") return "Đăng nhập Google chưa sẵn sàng. Vui lòng đăng nhập bằng email.";
  if (error === "auth_required") return "Bạn cần đăng nhập trước khi thực hiện thao tác này.";
  if (error === "oauth") return "Không tạo được phiên đăng nhập Google. Vui lòng thử lại.";
  if (error === "google_access_denied") return "Google chưa cho phép tài khoản này đăng nhập vào ứng dụng. Nếu ứng dụng đang ở chế độ thử nghiệm, hãy thêm email này vào danh sách test users hoặc chuyển OAuth consent screen sang production.";
  if (error === "callback") return "Phiên đăng nhập Google không hợp lệ hoặc chưa được tạo.";
  if (error === "google_verify") return "Google đã xác thực thành công, nhưng hệ thống chưa xác minh được tài khoản.";
  if (error === "role_lookup") return "Hệ thống chưa xác minh được quyền truy cập. Vui lòng đăng nhập lại hoặc liên hệ quản trị viên.";
  if (error === "password_required") return "Vui lòng nhập email và mật khẩu.";
  if (error === "password_login") return "Email hoặc mật khẩu không đúng. Tài khoản tạo bằng Google cần đăng nhập bằng Google.";
  if (error === "account_locked") return "Tài khoản này đã bị khóa. Vui lòng liên hệ quản trị viên.";
  return "";
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const params = await searchParams;
  const next = typeof params.next === "string" && params.next.startsWith("/") && !params.next.startsWith("//") ? params.next : "/";
  const nextQuery = next !== "/" ? `?next=${encodeURIComponent(next)}` : "";

  // Demo accounts share a public password; never advertise them on production.
  const showDemoLogin = process.env.SHOW_DEMO_LOGIN === "true" || process.env.NODE_ENV !== "production";

  return (
    <AuthLayout
      eyebrow="Chào mừng trở lại"
      title="Đăng nhập hệ thống"
      intro="Truy cập đặt phòng, lịch sử booking và khu vực làm việc theo vai trò đã được cấp."
      message={errorMessage(params.error)}
    >
      <GoogleButton href={`/auth/login/google${nextQuery}`} label="Đăng nhập với Google" />

      <Divider label="hoặc đăng nhập bằng email" />

      <form action="/auth/login/password" className="grid gap-4" method="post">
        <input type="hidden" name="next" value={next} />
        <label className="grid gap-2 text-sm font-medium text-ink-soft">
          Email
          <input className="field" name="email" type="email" placeholder="ban@email.com" defaultValue={showDemoLogin ? "demo@gmail.com" : undefined} autoComplete="email" required />
        </label>
        <label className="grid gap-2 text-sm font-medium text-ink-soft">
          Mật khẩu
          <input className="field" name="password" type="password" defaultValue={showDemoLogin ? "demo123" : undefined} autoComplete="current-password" required />
        </label>
        <button className="btn-primary mt-1 w-full min-h-12" type="submit">Đăng nhập <ArrowRight className="size-4" aria-hidden="true" /></button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        Chưa có tài khoản? <Link className="font-semibold text-brand underline-offset-4 hover:underline" href={`/register${nextQuery}`}>Đăng ký ngay</Link>
      </p>

      {showDemoLogin && (
        <details className="group mt-5 rounded-2xl border border-line-soft bg-white text-xs leading-5 text-muted">
          <summary className="flex list-none items-center justify-between px-4 py-3 text-sm font-medium text-ink [&::-webkit-details-marker]:hidden">
            Tài khoản demo (mật khẩu chung: demo123)
            <ChevronDown className="size-4 transition group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="grid gap-2 px-4 pb-4">
            {demoAccounts.map((account) => (
              <div className="rounded-xl bg-cream px-3 py-2" key={account.role}>
                <p className="font-semibold text-brand">{account.role}</p>
                <p><strong>{account.email}</strong></p>
                <p>{account.note}</p>
              </div>
            ))}
            <p className="mt-1">
              Có thể nhập nhanh <strong>ownerstaffdemo</strong> hoặc <strong>staffdemo</strong>, hệ thống sẽ tự đổi sang email demo đúng.
            </p>
          </div>
        </details>
      )}
    </AuthLayout>
  );
}
