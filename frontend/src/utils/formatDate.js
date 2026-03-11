export const formatDateTime = (date) => {
  const d = new Date(date);

  const time = d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const day = d.toLocaleDateString();

  return `${day} ${time}`;
};
