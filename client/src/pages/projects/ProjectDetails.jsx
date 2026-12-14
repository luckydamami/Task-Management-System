import { useParams } from "react-router-dom";

import Card from "../../components/ui/Card.jsx";

function ProjectDetails() {
  const { projectId } = useParams();

  return (
    <Card
      title="Project Details"
      description="Manage project tasks and team members."
    >
      <p className="text-sm text-slate-500">Project ID: {projectId}</p>
    </Card>
  );
}

export default ProjectDetails;
