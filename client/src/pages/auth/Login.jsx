import { Link } from "react-router-dom";

import Card from "../../components/ui/Card.jsx";
import { ROUTES } from "../../constants/routes.js";

function Login() {
  return (
    <Card title="Welcome back" description="Sign in to your TaskFlow account.">
      <p className="mb-6 text-sm text-slate-500">
        Login form coming in Step 8.5.
      </p>

      <p className="text-sm">
        Don't have an account?{" "}
        <Link to={ROUTES.REGISTER} className="font-medium text-primary">
          Register
        </Link>
      </p>
    </Card>
  );
}

export default Login;
