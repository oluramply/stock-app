import React from "react";

interface IProps {
  display?: boolean;
  children: React.ReactNode;
}

const Hidden = ({ display, children }: IProps) => {
  if (display) return children;
  return null;
};

export default Hidden;
