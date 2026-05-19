import React from "react";
import { RouterProvider } from "react-router";
import { router } from "./apps.routes.jsx";
import { AuthProvider } from "./features/auth/auth.contex.jsx";
import { InterviewProvider } from "./features/interview/interview.context.jsx";
const App = () => {
  return (
    <AuthProvider>
      <InterviewProvider>
        <RouterProvider router={router} />
      </InterviewProvider>
    </AuthProvider>
  );
};

export default App;
