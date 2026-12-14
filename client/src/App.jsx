// import { useState } from "react";
// import { FolderOpen, Plus } from "lucide-react";

// import Button from "./components/ui/Button.jsx";
// import Input from "./components/ui/Input.jsx";
// import Card from "./components/ui/Card.jsx";
// import Badge from "./components/ui/Badge.jsx";
// import Modal from "./components/ui/Modal.jsx";
// import Spinner from "./components/ui/Spinner.jsx";
// import EmptyState from "./components/ui/EmptyState.jsx";

// function App() {
//   const [isModalOpen, setIsModalOpen] = useState(false);

//   return (
//     <main className="min-h-screen bg-background p-6 md:p-10">
//       <div className="mx-auto max-w-6xl space-y-6">
//         {/* Page Heading */}
//         <header>
//           <h1 className="text-3xl font-bold">TaskFlow Design System</h1>

//           <p className="mt-2 text-slate-500">
//             Reusable UI components for TaskFlow.
//           </p>
//         </header>

//         {/* Buttons */}
//         <Card title="Buttons">
//           <div className="flex flex-wrap gap-3">
//             <Button>Primary</Button>
//             <Button variant="secondary">Secondary</Button>
//             <Button variant="outline">Outline</Button>
//             <Button variant="danger">Delete</Button>
//             <Button variant="ghost">Ghost</Button>
//             <Button loading>Saving...</Button>
//             <Button disabled>Disabled</Button>
//           </div>
//         </Card>

//         {/* Inputs */}
//         <Card title="Form Inputs">
//           <div className="grid gap-4 md:grid-cols-2">
//             <Input label="Project Name" placeholder="Enter project name" />

//             <Input
//               label="Email"
//               type="email"
//               placeholder="Enter email"
//               error="Please enter a valid email"
//             />
//           </div>
//         </Card>

//         {/* Badges */}
//         <Card title="Task Status">
//           <div className="flex flex-wrap gap-3">
//             <Badge>Todo</Badge>
//             <Badge variant="info">In Progress</Badge>
//             <Badge variant="warning">In Review</Badge>
//             <Badge variant="success">Completed</Badge>
//             <Badge variant="danger">Urgent</Badge>
//             <Badge variant="purple">Owner</Badge>
//           </div>
//         </Card>

//         {/* Loading */}
//         <Card title="Loading State">
//           <Spinner size={32} label="Loading projects..." className="py-6" />
//         </Card>

//         {/* Empty State */}
//         <Card title="Empty State">
//           <EmptyState
//             icon={FolderOpen}
//             title="No projects found"
//             description="Create your first project to get started."
//             action={
//               <Button onClick={() => setIsModalOpen(true)}>
//                 <Plus size={16} />
//                 Create Project
//               </Button>
//             }
//           />
//         </Card>

//         {/* Modal */}
//         <Modal
//           isOpen={isModalOpen}
//           onClose={() => setIsModalOpen(false)}
//           title="Create Project"
//         >
//           <div className="space-y-4">
//             <Input label="Project Name" placeholder="Enter project name" />

//             <Input label="Description" placeholder="Enter description" />

//             <div className="flex justify-end gap-3">
//               <Button variant="outline" onClick={() => setIsModalOpen(false)}>
//                 Cancel
//               </Button>

//               <Button onClick={() => setIsModalOpen(false)}>
//                 Create Project
//               </Button>
//             </div>
//           </div>
//         </Modal>
//       </div>
//     </main>
//   );
// }

// export default App;

import AppRouter from "./routes/AppRouter.jsx";

function App() {
  return <AppRouter />;
}

export default App;
