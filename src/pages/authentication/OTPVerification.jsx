import { useState, useRef, useEffect } from "react";
import Button from "../../ui/Button";
import CountDown from "../../components/global/CountDown";
import { useNavigate, NavLink } from "react-router";
import { ErrorToast, SuccessToast } from "../../components/global/Toaster";
import axiosinstance from "../../axios";
import Cookies from 'js-cookie'
const OTPVerification = () => {
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [seconds, setSeconds] = useState(60);

  const navigate = useNavigate();
  const inputs = useRef([]);
  const email = localStorage.getItem('email')


  const handleChange = (e, index) => {
    const { value } = e.target;
    if (/^\d$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      if (index < otp.length - 1) {
        inputs.current[index + 1].focus();
      }
    }
  };


  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const newOtp = [...otp];
      newOtp[index] = "";
      setOtp(newOtp);
      if (index > 0) {
        inputs.current[index - 1].focus();
      }
    }
  };


  const handlePaste = (e) => {
    const pastedData = e.clipboardData.getData("Text");
    if (/^\d{6}$/.test(pastedData)) {
      setOtp(pastedData.split(""));
    }
    e.preventDefault();
  };


  useEffect(() => {
    const otpString = otp.join("");
    if (otpString.length === 6 && !otp.includes("")) {
      verifyOtp(otpString);
    }
  }, [otp]);


  const verifyOtp = async (otpString) => {
    if (loading) return;

    setLoading(true);
    try {
      const response = await axiosinstance.post("/user/otp/verify", { otp: otpString, email: email });
      if (response.status === 200) {
        SuccessToast("OTP verified successfully!");
        Cookies.set('adminToken', response?.data?.data?.token)
        navigate("/auth/change-password");
      }
    } catch (err) {
      ErrorToast(err?.response?.data?.message || "OTP verification failed");
      setOtp(Array(6).fill(""));
      inputs.current[0].focus();
    } finally {
      setLoading(false);
    }
  };
  const resendOtp = async () => {
    setResendLoading(true)
    try {
      const response = await axiosinstance.post("/user/otp/request", {
        email: email,
      });

      if (response.status === 200) {
        SuccessToast("OTP resent successfully!");
        setIsActive(true);
        setSeconds(60);
        setOtp(Array(6).fill(""));
        inputs.current[0].focus();
      }
    } catch (error) {
      ErrorToast(error?.response?.data?.message || "Something went wrong!");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="relative">
      <h2 className="text-xl font-semibold text-ink">Enter the code</h2>
      <p className="mt-1.5 text-[13px] leading-relaxed text-ink-500">
        We sent a 6 digit code to <span className="font-medium text-ink">{email || "your email"}</span>.
      </p>

      <div className="mt-6 flex items-center justify-between gap-2" role="group" aria-label="6 digit code">
        {otp.map((_, index) => (
          <input
            key={index}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            autoFocus={index === 0}
            maxLength="1"
            value={otp[index]}
            onChange={(e) => handleChange(e, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onPaste={handlePaste}
            ref={(el) => (inputs.current[index] = el)}
            aria-label={`Digit ${index + 1}`}
            className={`h-12 w-full min-w-0 rounded-lg border bg-white/70 text-center text-lg font-semibold text-ink shadow-card transition-colors focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/20 disabled:opacity-50 ${otp[index] ? "border-signal/50" : "border-ink-900/[0.12]"}`}
            disabled={loading}
          />
        ))}
      </div>

      <div className="mt-6 text-center">
        {isActive ? (
          <p className="text-[13px] text-ink-500">
            Resend code in{" "}
            <span className="font-semibold tabular-nums text-ink">
              <CountDown isActive={isActive} setIsActive={setIsActive} seconds={seconds} setSeconds={setSeconds} />
            </span>
          </p>
        ) : (
          <Button type="button" variant="secondary" size="lg" className="w-full" onClick={resendOtp} loading={resendLoading}>
            {resendLoading ? "Resending" : "Resend code"}
          </Button>
        )}
      </div>

      <NavLink to="/auth/login" className="mt-4 block text-center text-[13px] font-medium text-signal-700 hover:underline">
        Back to sign in
      </NavLink>

      {loading && (
        <div className="absolute inset-0 -m-3 flex items-center justify-center rounded-xl bg-white/70 backdrop-blur-[2px]" role="status" aria-label="Verifying">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-signal border-t-transparent" />
        </div>
      )}
    </div>
  );
};

export default OTPVerification;