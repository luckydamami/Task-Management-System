import {
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
  taskParamsSchema,
} from "./src/validators/taskValidator.js";

const tests = [
  {
    name: "Valid Task Creation",
    schema: createTaskSchema,
    data: {
      title: "Develop Login API",
      description: "Implement JWT authentication",
      priority: "high",
    },
    expected: true,
  },
  {
    name: "Invalid Task Title",
    schema: createTaskSchema,
    data: {
      title: "",
    },
    expected: false,
  },
  {
    name: "Invalid Priority",
    schema: createTaskSchema,
    data: {
      title: "Develop Login API",
      priority: "super-high",
    },
    expected: false,
  },
  {
    name: "Invalid Assigned User",
    schema: createTaskSchema,
    data: {
      title: "Develop Login API",
      assignedTo: "12345",
    },
    expected: false,
  },
  {
    name: "Valid Task Update",
    schema: updateTaskSchema,
    data: {
      status: "in-progress",
    },
    expected: true,
  },
  {
    name: "Empty Task Update",
    schema: updateTaskSchema,
    data: {},
    expected: false,
  },
  {
    name: "Unauthorized Field",
    schema: createTaskSchema,
    data: {
      title: "Develop Login API",
      role: "admin",
    },
    expected: false,
  },
  {
    name: "Valid Pagination",
    schema: taskQuerySchema,
    data: {
      page: "2",
      limit: "10",
    },
    expected: true,
  },
  {
    name: "Invalid Pagination",
    schema: taskQuerySchema,
    data: {
      page: "0",
      limit: "200",
    },
    expected: false,
  },
  {
    name: "Invalid Route Params",
    schema: taskParamsSchema,
    data: {
      projectId: "123",
      taskId: "456",
    },
    expected: false,
  },
  {
    name: "Invalid Due Date",
    schema: createTaskSchema,
    data: {
      title: "Develop Login API",
      dueDate: "not-a-date",
    },
    expected: false,
  },
  {
    name: "Valid Unassignment",
    schema: updateTaskSchema,
    data: {
      assignedTo: null,
    },
    expected: true,
  },
];

let passed = 0;

for (const test of tests) {
  const result = test.schema.safeParse(test.data);

  const isPassed = result.success === test.expected;

  console.log(`\n--- ${test.name} ---`);

  console.log(isPassed ? "PASS" : "FAIL");

  if (isPassed) {
    passed++;
  }

  if (result.success) {
    console.log(result.data);
  } else {
    console.log(result.error.issues);
  }
}

console.log(`\nTests Passed: ${passed}/${tests.length}`);

if (passed !== tests.length) {
  process.exitCode = 1;
}
