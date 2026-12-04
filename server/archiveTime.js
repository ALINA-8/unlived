function getArchiveTime(value = 12) {
  const n = [6, 12, 36, 60, 120].includes(Number(value))
    ? Number(value)
    : 12;

  const now = new Date();

  const d = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth() + n + 1,
    0
  ));

  const month = d.toLocaleString("en", {
    month: "long",
    timeZone: "UTC"
  });

  return {
    year: d.getUTCFullYear(),
    month,
    monthShort: month.slice(0, 3).toUpperCase(),
    daysInMonth: d.getUTCDate(),
    isoDate: d.toISOString().slice(0, 10),
    packageDate:
      `${month} ${d.getUTCDate()}, ${d.getUTCFullYear()}`
  };
}

module.exports = {
  getArchiveTime
};