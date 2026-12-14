import { Link } from "react-router-dom";

import Card from "../../components/ui/Card.jsx";
import { ROUTES } from "../../constants/routes.js";

function Register() {
  return (
    <Card title="Create an account" description="Get started with TaskFlow.">
      <p className="mb-6 text-sm text-slate-500">
        Registration form coming in Step 8.5.
      </p>

      <p className="text-sm">
        Already have an account?{" "}
        <Link to={ROUTES.LOGIN} className="font-medium text-primary">
          Login
        </Link>
      </p>
    </Card>
  );
}

export default Register;
