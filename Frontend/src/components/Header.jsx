import React from "react";

export default function Header({ title, message }) {
  return (
    <div className="flex justify-between items-center mb-4">
      <h2 className="text-2xl font-bold">{title}</h2>
      {message && <span className="text-green-600 font-medium">{message}</span>}
    </div>
  );
}
