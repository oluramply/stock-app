import { dark } from "@clerk/themes";
import { SignIn } from "@clerk/nextjs";

const Login = () => (
  <div className="h-svh flex items-center justify-center">
    <SignIn appearance={{ theme: dark }} />
  </div>
);

export default Login;
