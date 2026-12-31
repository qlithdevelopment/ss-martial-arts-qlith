export const formatDate = (dateStr, options) => {
  if (!dateStr) return "";
  const date = new Date(String(dateStr).replace(" ", "T"));
  if (isNaN(date.getTime())) return dateStr; // fallback if parsing fails

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    ...options,
  });
};

export const getBeltColor = (belt) => {
  if (!belt) {
    return {
      bg: "bg-slate-100",
      border: "border-slate-200",
      text: "text-slate-600",
    };
  }

  const b = belt.toLowerCase().trim();

  if (b.includes("white"))
    return {
      bg: "bg-[#fffffc]",
      border: "border-[#d9d9d6]",
      text: "text-[#1a1a1a]",
    };

  if (b.includes("yellow"))
    return {
      bg: "bg-[#eab308]",
      border: "border-[#eab308]",
      text: "text-[#1a1a1a]",
    };

  if (b.includes("orange"))
    return {
      bg: "bg-[#ea580c]",
      border: "border-[#ea580c]",
      text: "text-white",
    };

  if (b.includes("green"))
    return {
      bg: "bg-[#15803d]",
      border: "border-[#15803d]",
      text: "text-white",
    };

  if (b.includes("blue"))
    return {
      bg: "bg-[#1d4ed8]",
      border: "border-[#1d4ed8]",
      text: "text-white",
    };

  if (b.includes("purple"))
    return {
      bg: "bg-[#7c3aed]",
      border: "border-[#7c3aed]",
      text: "text-white",
    };

  if (b.includes("maroon"))
    return {
      bg: "bg-[#dc2626]",
      border: "border-[#dc2626]",
      text: "text-white",
    };

  if (b.includes("brown"))
    return {
      bg: "bg-[#4a2e2a]",
      border: "border-[#4a2e2a]",
      text: "text-white",
    };

  if (b.includes("black"))
    return {
      bg: "bg-[#0a0a0a]",
      border: "border-[#0a0a0a]",
      text: "text-white",
    };

  return {
    bg: "bg-slate-100",
    border: "border-slate-200",
    text: "text-slate-600",
  };
};
