import LoginForm from "@/components/loginform";

export default function Home() {
  return (
    <div className="min-h-screen flex">
      <LoginForm />

      <div className="hidden lg:flex lg:w-1/2 bg-[#2563eb] items-center justify-center p-12">
        <div className="max-w-lg">
          <h2 className="text-5xl font-bold text-[#ffffff] mb-6">ticktock</h2>
          <p className="text-white/90 text-lg leading-relaxed">
            Introducing ticktock, our cutting-edge timesheet web application
            designed to revolutionize how you manage employee work hours. With
            ticktock, you can effortlessly track and monitor employee attendance
            and productivity from anywhere, anytime, using any
            internet-connected device.
          </p>
        </div>
      </div>
    </div>
  );
}
