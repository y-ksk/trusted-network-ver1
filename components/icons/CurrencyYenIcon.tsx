import React from 'react';

const CurrencyYenIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
    {...props}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 6v12m-3-6h6m-6 0H6m6 0h3m-6 3H6m3-6h3m6 0c1.657 0 3 1.343 3 3s-1.343 3-3 3-3-1.343-3-3 1.343-3 3-3z"
    />
    <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 18.75a8.25 8.25 0 100-16.5 8.25 8.25 0 000 16.5z"
    />
  </svg>
);

export default CurrencyYenIcon;
