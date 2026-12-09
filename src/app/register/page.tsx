import Link from "next/link";
import { UserPlus } from "lucide-react";
import { AuthLayout, Divider, GoogleButton } from "@/components/auth-layout";

function errorMessage(error?: string) {
  if (error === "api_env") return "Hệ thống chưa sẵn sàng. Vui lòng thử lại sau.";
  if (error === "required") return "Vui lòng nhập đủ họ tên, email và mật khẩu.";
  if (error === "password_short") return "Mật khẩu cần ít nhất 8 ký tự.";
  if (error === "password_mismatch") return "Mật khẩu nhập lại không khớp.";
  if (error === "email_taken") return "Email này đã có tài khoản. Hãy đăng nhập, hoặc dùng Google nếu bạn từng đăng nhập bằng Google.";
  if (error === "invalid") return "Thông tin chưa hợp lệ. Vui lòng kiểm tra email và mật khẩu (8–128 ký tự).";
  return "";
}

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ error?: string; next?: string }> }) {
  const params = await searchParams;
  const next = typeof params.next === "string" && params.next.startsWith("/") && !params.next.startsWith("//") ? params.next : "/";
  const nextQuery = next !== "/" ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <AuthLayout
      eyebrow="Tạo tài khoản mới"
      title="Đăng ký tài khoản"
      intro="Tạo tài khoản khách để đặt phòng, thanh toán và theo dõi lịch sử chuyến đi."
      message={errorMessage(params.error)}
    >
      <GoogleButton href={`/auth/login/google${nextQuery}`} label="Đăng ký nhanh với Google" />

      <Divider label="hoặc đăng ký bằng email" />

      <form action="/auth/register" className="grid gap-4" method="post">
        <input type="hidden" name="next" value={next} />
        <label className="grid gap-2 text-sm font-medium text-ink-soft">
          Họ và tên
          <input className="field" name="name" type="text" maxLength={80} autoComplete="name" required />
        </label>
        <label className="grid gap-2 text-sm font-medium text-ink-soft">
          Email
          <input className="field" name="email" type="email" placeholder="ban@email.com" autoComplete="email" required />
        </label>
        <label className="grid gap-2 text-sm font-medium text-ink-soft">
          Mật khẩu
          <input className="field" name="password" type="password" minLength={8} maxLength={128} autoComplete="new-password" aria-describedby="password-hint" required />
          <span className="text-xs font-normal text-muted" id="password-hint">Tối thiểu 8 ký tự.</span>
        </label>
        <label className="grid gap-2 text-sm font-medium text-ink-soft">
          Nhập lại mật khẩu
          <input className="field" name="confirmPassword" type="password" minLength={8} maxLength={128} autoComplete="new-password" required />
        </label>
        <button className="btn-primary mt-1 w-full min-h-12" type="submit"><UserPlus className="size-4" aria-hidden="true" /> Tạo tài khoản</button>
      </form>

      <p className="mt-5 text-center text-sm text-muted">
        Đã có tài khoản? <Link className="font-semibold text-brand underline-offset-4 hover:underline" href={`/login${nextQuery}`}>Đăng nhập</Link>
      </p>
    </AuthLayout>
  );
}
