"use client";
import Footer from "@/components/footer";
import Header from "@/components/header";
import ModelPage from "@/components/modelpage";
import { ArrowDown, ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function endOfDay(d) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 10);
  return x;
}

function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diff);
  monday.setHours(0, 0, 0, 0);
  monday.setMilliseconds(0);
  return monday;
}

function getFridayFromMonday(monday) {
  const f = new Date(monday);
  f.setDate(f.getDate() + 4);
  f.setHours(23, 59, 59, 10);
  return f;
}

function addWeeks(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n * 7);
  return d;
}

function formatWeekLabel(monday, friday) {
  const dayStart = monday.getDate();
  const dayEnd = friday.getDate();

  const monthName = friday.toLocaleString(undefined, { month: "long" });
  const year = friday.getFullYear();

  if (
    monday.getMonth() === friday.getMonth() &&
    monday.getFullYear() === friday.getFullYear()
  ) {
    return `${dayStart}–${dayEnd} ${monthName} ${year}`;
  } else {
    const monthStart = monday.toLocaleString(undefined, { month: "short" });
    const monthEnd = friday.toLocaleString(undefined, { month: "short" });
    const startYear = monday.getFullYear();
    const endYear = friday.getFullYear();
    if (startYear === endYear) {
      return `${dayStart} ${monthStart} – ${dayEnd} ${monthEnd} ${endYear}`;
    } else {
      return `${dayStart} ${monthStart} ${startYear} – ${dayEnd} ${monthEnd} ${endYear}`;
    }
  }
}

const weekNumberColors = {
  Completed: "text-[#03543F]",
  Incomplete: "text-[#723B13]",
  Missing: "text-[#99154B]",
};

const Status = ["Completed", "Incomplete", "Missing"];

const statusColors = {
  Completed: { bg: "bg-[#DEF7EC]", text: "text-[#03543F]" },
  Incomplete: { bg: "bg-[#FDF6B2]", text: "text-[#723B13]" },
  Missing: { bg: "bg-[#FCE8F3]", text: "text-[#99154B]" },
};

const Page = () => {
  const router = useRouter();

  const [perPage, setPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [dateRangeOpen, setDateRangeOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [allRecords, setAllRecords] = useState([]);
  const [selectedProject, setSelectedProject] = useState("Project Name");
  const [selectedWorkType, setSelectedWorkType] = useState("Bug fixes");
  const [taskDescription, setTaskDescription] = useState("");
  const [hours, setHours] = useState(12);

  const [filterStartDate, setFilterStartDate] = useState(null);
  const [filterEndDate, setFilterEndDate] = useState(null);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("All");

  const perPageOptions = [5, 10, 20, 50];

  const initialWeekStart = useMemo(() => {
    const today = new Date();
    const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    return getMonday(firstOfMonth);
  }, []);

  const generateWeeksFromMonday = React.useCallback(
    (mondayStart, count, startingIndex = 0) => {
      const arr = [];
      for (let i = 0; i < count; i++) {
        const mon = addWeeks(mondayStart, i);
        const fri = getFridayFromMonday(mon);
        const id = `${mon.getFullYear()}-${(mon.getMonth() + 1)
          .toString()
          .padStart(2, "0")}-${mon.getDate()}`;

        let recdata = allRecords.find(
          (rec) => rec.id === formatWeekLabel(mon, fri)
        );
        if (recdata) {
          arr.push({
            id,
            weekIndexFromInitial: startingIndex + i,
            start: mon,
            end: fri,
            dateRange: formatWeekLabel(mon, fri),
            status: recdata.totalHours >= 40 ? "Completed" : "Incomplete",
            action: recdata.totalHours >= 40 ? "View" : "Update",
          });
        } else {
          arr.push({
            id,
            weekIndexFromInitial: startingIndex + i,
            start: mon,
            end: fri,
            dateRange: formatWeekLabel(mon, fri),
            status: "Missing",
            action: "Create",
          });
        }
      }
      return arr;
    },
    [allRecords]
  );

  function parseDateStringAsStart(dateStr) {
    if (!dateStr) return null;
    const d = new Date(dateStr + "T00:00:00");
    return startOfDay(d);
  }
  function parseDateStringAsEnd(dateStr) {
    if (!dateStr) return null;
    const d = new Date(dateStr + "T00:00:00");
    return endOfDay(d);
  }

  const filteredWeeks = useMemo(() => {
    if (!filterStartDate && !filterEndDate && selectedStatusFilter === "All") {
      return null;
    }

    const BACK = 0;
    const FORWARD = 50;
    const allWeeks = [];
    const baseMonday = addWeeks(initialWeekStart, -BACK);
    const total = BACK + FORWARD + 1;
    for (let i = 0; i < total; i++) {
      const mon = addWeeks(baseMonday, i);
      const fri = getFridayFromMonday(mon);
      allWeeks.push({
        id: `${mon.getFullYear()}-${mon.getMonth() + 1}-${mon.getDate()}`,
        start: mon,
        end: fri,
        dateRange: formatWeekLabel(mon, fri),
        status: "Missing",
      });
    }

    let arr = allWeeks;

    if (filterStartDate || filterEndDate) {
      const fStart =
        parseDateStringAsStart(filterStartDate) ?? new Date(-8640000000000000);
      const fEnd =
        parseDateStringAsEnd(filterEndDate) ?? new Date(8640000000000000);
      arr = arr.filter((w) => !(w.end < fStart || w.start > fEnd));
    }

    if (selectedStatusFilter !== "All") {
      arr = arr.filter((w) => w.status === selectedStatusFilter);
    }

    const final = arr.map((w) => {
      const diffMs = w.start - initialWeekStart;
      const weekIndexFromInitial = Math.round(
        diffMs / (7 * 24 * 60 * 60 * 1000)
      );
      return {
        id: w.id,
        start: w.start,
        end: w.end,
        dateRange: w.dateRange,
        status: w.status,
        action: "Open",
        weekIndexFromInitial,
      };
    });

    final.sort((a, b) => a.weekIndexFromInitial - b.weekIndexFromInitial);

    return final;
  }, [filterStartDate, filterEndDate, selectedStatusFilter, initialWeekStart]);

  const displayedWeeks = useMemo(() => {
    if (filteredWeeks) {
      const totalItems = filteredWeeks.length;
      const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
      const clampedPage = Math.min(Math.max(currentPage, 1), totalPages);
      const startIdx = (clampedPage - 1) * perPage;
      return filteredWeeks.slice(startIdx, startIdx + perPage);
    }

    const offsetWeeks = (currentPage - 1) * perPage;
    const startMonday = addWeeks(initialWeekStart, offsetWeeks);
    const weeks = generateWeeksFromMonday(startMonday, perPage, offsetWeeks);
    return weeks;
  }, [
    filteredWeeks,
    currentPage,
    perPage,
    initialWeekStart,
    generateWeeksFromMonday,
  ]);

  const totalPages = useMemo(() => {
    if (filteredWeeks) {
      return Math.max(1, Math.ceil(filteredWeeks.length / perPage));
    }
    return 10;
  }, [filteredWeeks, perPage]);

  const handleActionClick = (sheet) => {
    // if (sheet.action === "Create") {
    //   setIsModalOpen(true);
    // } else {
    router.push(`/dashboard/${encodeURIComponent(sheet.dateRange)}`);
    sessionStorage.setItem("selectedWeek", JSON.stringify(sheet));
    // }
  };

  const GetAllData = async () => {
    const res = await fetch("/api/timesheet/getdata", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    const result = await res.json();
    if (result.success) {
      setAllRecords(result.data);
    } else {
      setAllRecords([]);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const monthLabelFromInitial = useMemo(() => {
    const labelDate = initialWeekStart;
    return labelDate.toLocaleString(undefined, {
      month: "long",
      year: "numeric",
    });
  }, [initialWeekStart]);

  useEffect(() => {
    const fetchData = async () => {
      await GetAllData();
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex flex-col">
      <Header />

      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-[#e5e5e5] p-4 md:p-6 lg:p-8">
            <h1 className="text-xl md:text-2xl font-semibold text-[#1a1a1a] mb-6">
              Your Timesheets
            </h1>

            <div className="flex flex-wrap gap-3 mb-6 relative">
              <div className="relative">
                <button
                  onClick={() => {
                    setDateRangeOpen((s) => !s);
                    setStatusOpen(false);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 border border-[#e5e5e5] rounded-md text-sm text-[#666] hover:bg-[#f9f9f9] min-w-[140px] justify-between"
                >
                  <span>Date Range</span>
                  <ChevronDown size={16} className="text-[#999]" />
                </button>

                {dateRangeOpen && (
                  <div className="absolute z-20 mt-2 left-0 w-[340px] bg-white border border-[#e5e5e5] rounded shadow-md p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm font-medium">
                        {monthLabelFromInitial}
                      </div>
                    </div>

                    <div className="mb-2 text-xs text-[#666]">
                      Select date range (inclusive)
                    </div>
                    <div className="flex gap-2 items-center mb-3">
                      <input
                        type="date"
                        value={filterStartDate ?? ""}
                        onChange={(e) =>
                          setFilterStartDate(e.target.value || null)
                        }
                        className="px-2 py-2 border border-[#e5e5e5] rounded w-1/2 text-sm"
                      />
                      <span className="text-sm text-[#666]">to</span>
                      <input
                        type="date"
                        value={filterEndDate ?? ""}
                        onChange={(e) =>
                          setFilterEndDate(e.target.value || null)
                        }
                        className="px-2 py-2 border border-[#e5e5e5] rounded w-1/2 text-sm"
                      />
                    </div>

                    <div className="mb-2 text-xs text-[#666]">Quick pick</div>
                    <div className="flex gap-2 mb-3">
                      <button
                        onClick={() => {
                          const today = new Date();
                          const normalized = new Date(
                            today.getFullYear(),
                            today.getMonth(),
                            1
                          );
                          const last = new Date(
                            normalized.getFullYear(),
                            normalized.getMonth() + 1,
                            0
                          );
                          setFilterStartDate(
                            normalized.toISOString().slice(0, 10)
                          );
                          setFilterEndDate(last.toISOString().slice(0, 10));
                        }}
                        className="px-3 py-1.5 text-sm border border-[#e5e5e5] rounded"
                      >
                        This calendar month
                      </button>
                    </div>

                    <div className="flex justify-end mt-3 gap-2">
                      <button
                        onClick={() => {
                          setFilterStartDate(null);
                          setFilterEndDate(null);
                        }}
                        className="px-3 py-1.5 text-sm border border-[#e5e5e5] rounded"
                      >
                        Clear
                      </button>
                      <button
                        onClick={() => setDateRangeOpen(false)}
                        className="px-3 py-2 text-sm border border-[#e5e5e5] rounded"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => {
                    setStatusOpen((s) => !s);
                    setDateRangeOpen(false);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 border border-[#e5e5e5] rounded-md text-sm text-[#666] hover:bg-[#f9f9f9] min-w-[120px] justify-between"
                >
                  <span>Status</span>
                  <ChevronDown size={16} className="text-[#999]" />
                </button>

                {statusOpen && (
                  <div className="absolute mt-2 left-0 w-[180px] bg-white border border-[#e5e5e5] rounded shadow-md p-3 z-20">
                    {Status.map((s) => (
                      <div key={s} className="mb-1 last:mb-0">
                        <button
                          onClick={() => {
                            setSelectedStatusFilter(s);
                            setStatusOpen(false);
                          }}
                          className={`w-full text-left px-2 py-2 rounded text-sm ${
                            selectedStatusFilter === s ? "bg-[#f3f4f6]" : ""
                          }`}
                        >
                          {s}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="hidden md:block overflow-x-auto h-[calc(100dvh-450px)]  ">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#e5e5e5]">
                    <th className="text-left py-3 px-4 text-xs font-medium text-[#666] uppercase tracking-wider">
                      <span className="flex items-center gap-1">
                        Week # <ArrowDown size={12} />
                      </span>
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-[#666] uppercase tracking-wider">
                      <span className="flex items-center gap-1">
                        Date <ArrowDown size={12} />
                      </span>
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-medium text-[#666] uppercase tracking-wider">
                      <span className="flex items-center gap-1">
                        Status <ArrowDown size={12} />
                      </span>
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-medium text-[#666] uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {displayedWeeks.map((sheet, idx) => (
                    <tr
                      key={sheet.id + "-" + idx}
                      className="border-b border-[#f0f0f0] last:border-b-0 hover:bg-[#fafafa]"
                    >
                      <td
                        className={`py-4 px-4 text-sm font-medium ${
                          weekNumberColors[sheet.status] ?? ""
                        }`}
                      >
                        {sheet.weekIndexFromInitial !== undefined
                          ? sheet.weekIndexFromInitial + 1
                          : (currentPage - 1) * perPage + idx + 1}
                      </td>
                      <td className="py-4 px-4 text-sm text-[#666]">
                        {sheet.dateRange}
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`inline-block px-3 py-1 text-xs font-medium rounded ${
                            statusColors[sheet.status]?.bg ?? "bg-[#f3f4f6]"
                          } ${
                            statusColors[sheet.status]?.text ?? "text-[#666]"
                          }`}
                        >
                          {sheet.status}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button
                          onClick={() => handleActionClick(sheet)}
                          className="text-sm text-[#2563eb] hover:text-[#1d4ed8] font-medium"
                        >
                          {sheet.action}
                        </button>
                      </td>
                    </tr>
                  ))}

                  {displayedWeeks.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-8 px-4 text-center text-sm text-[#666]"
                      >
                        No timesheets found for selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="md:hidden space-y-3 h-[calc(100dvh-450px)] overflow-y-auto">
              {displayedWeeks.map((sheet, idx) => (
                <div
                  key={sheet.id + "-" + idx}
                  className="border border-[#e5e5e5] rounded-lg p-4"
                >
                  <div className="flex justify-between items-start mb-2">
                    <span
                      className={`text-sm font-medium ${
                        weekNumberColors[sheet.status] ?? ""
                      }`}
                    >
                      {sheet.weekIndexFromInitial !== undefined
                        ? sheet.weekIndexFromInitial + 1
                        : (currentPage - 1) * perPage + idx + 1}
                    </span>
                    <span
                      className={`inline-block px-3 py-1 text-xs font-medium rounded ${
                        statusColors[sheet.status]?.bg ?? ""
                      } ${statusColors[sheet.status]?.text ?? ""}`}
                    >
                      {sheet.status}
                    </span>
                  </div>
                  <p className="text-sm text-[#666] mb-3">{sheet.dateRange}</p>
                  <button
                    onClick={() => handleActionClick(sheet)}
                    className="text-sm text-[#2563eb] hover:text-[#1d4ed8] font-medium"
                  >
                    {sheet.action}
                  </button>
                </div>
              ))}

              {displayedWeeks.length === 0 && (
                <div className="border border-[#e5e5e5] rounded-lg p-4 text-center text-sm text-[#666]">
                  No timesheets found for selected filters.
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-6 gap-4">
              <div className="relative flex items-center gap-2">
                <div className="relative">
                  <select
                    value={perPage}
                    onChange={(e) => {
                      setPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="px-2 py-2 border border-[#e5e5e5] rounded-[16] text-sm"
                  >
                    {perPageOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt} per page
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-1 flex-wrap">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage <= 1}
                  className="px-3 py-1.5 text-sm text-[#666] hover:bg-[#f5f5f5] rounded"
                >
                  Previous
                </button>

                {(() => {
                  const cp = currentPage;
                  const last = totalPages;
                  const pages = [];

                  if (cp <= 5) {
                    const end = Math.min(5, last);
                    for (let i = 1; i <= end; i++) {
                      pages.push(i);
                    }

                    if (last > 5) {
                      pages.push("ellipsis-right");
                      pages.push(last);
                    }
                  } else {
                    pages.push(1);

                    pages.push("ellipsis-left");

                    pages.push(cp);

                    if (cp < last - 1) {
                      pages.push("ellipsis-right");
                    }

                    if (cp !== last) {
                      pages.push(last);
                    }
                  }

                  return pages.map((num, idx) => {
                    if (num === "ellipsis-left" || num === "ellipsis-right") {
                      return (
                        <span key={idx} className="px-2 text-[#666]">
                          ...
                        </span>
                      );
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => setCurrentPage(num)}
                        className={`w-8 h-8 text-sm rounded ${
                          currentPage === num
                            ? "bg-[#2563eb] text-white"
                            : "text-[#666] hover:bg-[#f5f5f5]"
                        }`}
                      >
                        {num}
                      </button>
                    );
                  });
                })()}

                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage >= totalPages}
                  className="px-3 py-1.5 text-sm text-[#666] hover:bg-[#f5f5f5] rounded"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {isModalOpen && <ModelPage handleCloseModal={handleCloseModal} />}
    </div>
  );
};

export default Page;
