import React from 'react';

const TestComponent: React.FC = () => {
  return (
    <div className="p-8 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold text-gray-800 mb-4">Test Component</h1>
      <p className="text-gray-600">If you can see this, React is working correctly!</p>
      <div className="mt-4 p-4 bg-green-100 rounded">
        <p className="text-green-800">✅ React is rendering</p>
        <p className="text-green-800">✅ Tailwind CSS is working</p>
        <p className="text-green-800">✅ Component structure is correct</p>
      </div>
    </div>
  );
};

export default TestComponent;
