"use client";
import Footer from "@/components/footer";
import Header from "@/components/header";
import { MoreHorizontal, Plus } from "lucide-react";
import ModalPage from "@/components/modelpage";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ErrorAlert, SuccessAlert } from "@/components/alert";

const Page = () => {
  function getWeekDays(date) {
    const days = [];
    const labels = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    for (let i = 0; i < 5; i++) {
      const d = new Date(date);
      d.setDate(d.getDate() + i);
      days.push({
        date: formatDate(d),
        dayLabel: labels[i],
        tasks: [],
      });
    }
    return days;
  }
  function formatDate(date) {
    const d = new Date(date);

    const month = d.toLocaleString("en-US", { month: "short" });
    const day = d.getDate();
    const year = d.getFullYear();

    return `${month} ${day} ${year}`;
  }
  const params = useParams();
  const week = decodeURIComponent(params.week);
  let selectedWeek = null;
  if (typeof window !== "undefined") {
    selectedWeek = JSON.parse(sessionStorage.getItem("selectedWeek"));
  }

  const [weekData, setWeekData] = useState([]);

  const [activeMenu, setActiveMenu] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState({
    dayIndex: -1,
    taskId: null,
  });
  const [modalData, setModalData] = useState({
    project: "",
    workType: "Bug fixes",
    description: "",
    hours: 4,
    errors: {
      project: false,
      workType: false,
      description: false,
      hours: false,
    },
  });

  const totalHours = weekData.reduce(
    (acc, day) => acc + day.tasks.reduce((sum, task) => sum + task.hours, 0),
    0
  );
  const targetHours = 40;
  const progressPercent = Math.min((totalHours / targetHours) * 100, 100);

  const GetData = async () => {
    try {
      const res = await fetch("/api/timesheet/getdata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: week }),
      });

      const result = await res.json();

      if (!result.success) {
        if (selectedWeek) {
          const generated = getWeekDays(selectedWeek.start);
          setWeekData(generated);
        }
        return;
      }

      if (result.userdata?.data) {
        setWeekData(result.userdata.data);
        return;
      }

      if (selectedWeek) {
        const generated = getWeekDays(selectedWeek.start);
        setWeekData(generated);
      }
    } catch (error) {
      if (selectedWeek) {
        const generated = getWeekDays(selectedWeek.start);
        setWeekData(generated);
      }
    }
  };

  const SetData = async (dataObj, totalHours) => {
    try {
      const res = await fetch("/api/timesheet/setdata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: week,
          data: dataObj,
          totalHours: totalHours,
        }),
      });
      const result = await res.json();
      if (!result.success) {
        ErrorAlert("Data save failed: " + result.error);
      } else {
        SuccessAlert("Data saved successfully");
      }
    } catch (error) {
      ErrorAlert("Data save failed: " + error.message);
    }
  };

  const handleAddTask = (dayIndex) => {
    setEditingTask({ dayIndex, taskId: null });
    setModalData({
      project: "",
      workType: "Bug fixes",
      description: "",
      hours: 4,
    });
    setIsModalOpen(true);
    setActiveMenu(null);
  };

  const handleEditTask = (dayIndex, taskId) => {
    const task = weekData[dayIndex].tasks.find((t) => t.id === taskId);
    if (task) {
      setEditingTask({ dayIndex, taskId });
      setModalData({
        project: task.project,
        workType: task.workType,
        description: task.name,
        hours: task.hours,
      });
      setIsModalOpen(true);
    }
    setActiveMenu(null);
  };

  const handleSaveTask = () => {
    if (
      modalData.project === "" ||
      modalData.workType === "" ||
      modalData.description.trim() === ""
    ) {
      setModalData({
        ...modalData,
        errors: {
          project: modalData.project === "",
          workType: modalData.workType === "",
          description: modalData.description.trim() === "",
          hours: false,
        },
      });
      return;
    }
    const updated = [...weekData];

    if (editingTask.taskId) {
      const taskIndex = updated[editingTask.dayIndex].tasks.findIndex(
        (t) => t.id === editingTask.taskId
      );
      if (taskIndex !== -1) {
        updated[editingTask.dayIndex].tasks[taskIndex] = {
          ...updated[editingTask.dayIndex].tasks[taskIndex],
          name: modalData.description,
          hours: modalData.hours,
          project: modalData.project,
          workType: modalData.workType,
        };
      }
    } else {
      const newTask = {
        id: `task-${Date.now()}`,
        name: modalData.description,
        hours: modalData.hours,
        project: modalData.project,
        workType: modalData.workType,
      };
      updated[editingTask.dayIndex].tasks.push(newTask);
    }

    setWeekData(updated);
    const newTotalHours = updated.reduce(
      (acc, day) => acc + day.tasks.reduce((s, t) => s + t.hours, 0),
      0
    );
    SetData(updated, newTotalHours);
    setIsModalOpen(false);
  };

  const handleDeleteTask = (dayIndex, taskId) => {
    const updated = [...weekData];
    updated[dayIndex].tasks = updated[dayIndex].tasks.filter(
      (t) => t.id !== taskId
    );
    setWeekData(updated);
    const newTotalHours = updated.reduce(
      (acc, day) => acc + day.tasks.reduce((s, t) => s + t.hours, 0),
      0
    );
    SetData(updated, newTotalHours);
    setActiveMenu(null);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  useEffect(() => {
    const fetchData = async () => {
      await GetData();
    };
    fetchData();
  }, [week]);

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex flex-col">
      <Header />

      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-[#e5e5e5] p-4 md:p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-2">
              <div>
                <h1 className="text-xl md:text-2xl font-semibold text-[#1a1a1a]">
                  {"Week's timesheet"}
                </h1>
                <p className="text-sm text-[#999] mt-1">{week}</p>
              </div>

              <div className="w-full sm:w-48">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-[#1a1a1a]">
                    {totalHours}/{targetHours} hrs
                  </span>
                  <span className="text-xs text-[#999]">
                    {Math.round(progressPercent)}%
                  </span>
                </div>
                <div className="h-2 bg-[#e5e5e5] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#22c55e] rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-6 h-[calc(100dvh-324px)] overflow-y-auto">
              {weekData.map((day, dayIndex) => (
                <div key={day.date}>
                  <h3 className="text-sm font-medium text-[#1a1a1a] mb-3">
                    {day.date}
                  </h3>

                  <div className="space-y-2">
                    {day.tasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between py-3 px-4 bg-white border border-[#f0f0f0] rounded-lg hover:border-[#e5e5e5] group"
                      >
                        <span className="text-sm text-[#1a1a1a] flex-1">
                          {task.name || "New Task"}
                        </span>

                        <div className="flex items-center gap-3">
                          <span className="text-sm text-[#999]">
                            {task.hours} hrs
                          </span>
                          <span className="text-xs px-2.5 py-1 bg-[#dbeafe] text-[#2563eb] rounded font-medium">
                            {task.project}
                          </span>

                          <div className="relative">
                            <button
                              onClick={() =>
                                setActiveMenu(
                                  activeMenu === task.id ? null : task.id
                                )
                              }
                              className="p-1 hover:bg-[#f5f5f5] rounded text-[#999] hover:text-[#666]"
                            >
                              <MoreHorizontal size={16} />
                            </button>

                            {activeMenu === task.id && (
                              <div className="absolute right-0 top-full mt-1 bg-white border border-[#e5e5e5] rounded-lg shadow-lg py-1 z-10 min-w-[100px]">
                                <button
                                  onClick={() =>
                                    handleEditTask(dayIndex, task.id)
                                  }
                                  className="w-full px-4 py-2 text-left text-sm text-[#1a1a1a] hover:bg-[#f8fafc]"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() =>
                                    handleDeleteTask(dayIndex, task.id)
                                  }
                                  className="w-full px-4 py-2 text-left text-sm text-[#ef4444] hover:bg-[#f8fafc]"
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}

                    <button
                      onClick={() => handleAddTask(dayIndex)}
                      className="w-full py-3 border border-dashed border-[#e5e5e5] rounded-lg text-sm text-[#2563eb] hover:bg-[#f8fafc] hover:border-[#2563eb] transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus size={16} />
                      Add new task
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {isModalOpen && (
        <ModalPage
          handleCloseModal={handleCloseModal}
          editingTask={editingTask}
          modalData={modalData}
          setModalData={setModalData}
          handleSaveTask={handleSaveTask}
        />
      )}
    </div>
  );
};

export default Page;
