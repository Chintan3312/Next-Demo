import { ChevronDown, Info, Minus, Plus, X } from "lucide-react";
import React from "react";

const modelpage = ({
  handleCloseModal,
  editingTask,
  modalData,
  setModalData,
  handleSaveTask,
}) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between p-6 pb-4">
          <h2 className="text-lg font-semibold text-[#1a1a1a]">
            {editingTask?.taskId ? "Edit Task" : "Add New Task"}
          </h2>
          <button
            onClick={handleCloseModal}
            className="text-[#999] hover:text-[#666] transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-6 pb-6 space-y-5">
          <div>
            <label className="flex items-center gap-1 text-sm font-medium text-[#1a1a1a] mb-2">
              Select Project <span className="text-[#dc2626]">*</span>
              <Info size={14} className="text-[#999]" />
            </label>
            <div className="relative">
              <select
                value={modalData.project}
                onChange={(e) =>
                  setModalData({
                    ...modalData,
                    project: e.target.value,
                    errors: { ...modalData.errors, project: false },
                  })
                }
                className="w-full px-4 py-2.5 border border-[#e5e5e5] rounded-md text-sm text-[#666] appearance-none bg-white focus:outline-none focus:border-[#2563eb]"
              >
                <option value="">Project Name</option>
                <option value="Project A">Project A</option>
                <option value="Project B">Project B</option>
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#999] pointer-events-none"
              />
            </div>
            <span className="text-red-500 text-left text-sm">
              {modalData?.errors?.project && "Please select a project."}
            </span>
          </div>

          <div>
            <label className="flex items-center gap-1 text-sm font-medium text-[#1a1a1a] mb-2">
              Type of Work <span className="text-[#dc2626]">*</span>
              <Info size={14} className="text-[#999]" />
            </label>
            <div className="relative">
              <select
                value={modalData.workType}
                onChange={(e) =>
                  setModalData({
                    ...modalData,
                    workType: e.target.value,
                    errors: { ...modalData.errors, workType: false },
                  })
                }
                className="w-full max-w-[180px] px-4 py-2.5 border border-[#e5e5e5] rounded-md text-sm text-[#666] appearance-none bg-white focus:outline-none focus:border-[#2563eb]"
              >
                <option value="Bug fixes">Bug fixes</option>
                <option value="Development">Development</option>
                <option value="Design">Design</option>
                <option value="Meeting">Meeting</option>
              </select>
              <ChevronDown
                size={16}
                className="absolute left-[156px] top-1/2 -translate-y-1/2 text-[#999] pointer-events-none"
              />
            </div>
            <span className="text-red-500 text-left text-sm">
              {modalData?.errors?.workType && "Please select a work type."}
            </span>
          </div>

          <div>
            <label className="text-sm font-medium text-[#1a1a1a] mb-2 block">
              Task description <span className="text-[#dc2626]">*</span>
            </label>
            <textarea
              value={modalData.description}
              onChange={(e) =>
                setModalData({
                  ...modalData,
                  description: e.target.value,
                  errors: { ...modalData.errors, description: false },
                })
              }
              placeholder="Write text here ..."
              className="w-full px-4 py-3 border border-[#e5e5e5] rounded-md text-sm text-[#1a1a1a] placeholder-[#999] resize-none h-28 focus:outline-none focus:border-[#2563eb]"
            />
            <span className="text-red-500 text-left text-sm">
              {modalData?.errors?.description && "Please enter a description."}
            </span>
          </div>

          <div>
            <label className="text-sm font-medium text-[#1a1a1a] mb-2 block">
              Hours <span className="text-[#dc2626]">*</span>
            </label>
            <div className="flex items-center gap-0">
              <button
                onClick={() =>
                  setModalData({
                    ...modalData,
                    hours: Math.max(0, modalData.hours - 1),
                  })
                }
                className="w-10 h-10 flex items-center justify-center border border-[#e5e5e5] rounded-l-md bg-[#f9f9f9] hover:bg-[#f0f0f0] text-[#666]"
              >
                <Minus size={16} />
              </button>
              <input
                type="number"
                value={modalData.hours}
                min={1}
                max={40}
                onChange={(e) =>
                  setModalData({
                    ...modalData,
                    hours: Math.max(
                      1,
                      Math.min(40, Number.parseInt(e.target.value) || 1)
                    ),
                  })
                }
                className="w-12 h-10 border-t border-b border-[#e5e5e5] text-center text-sm text-[#1a1a1a] focus:outline-none"
              />
              <button
                onClick={() =>
                  setModalData({ ...modalData, hours: modalData.hours + 1 })
                }
                className="w-10 h-10 flex items-center justify-center border border-[#e5e5e5] rounded-r-md bg-[#f9f9f9] hover:bg-[#f0f0f0] text-[#666]"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={handleSaveTask}
            className="flex-1 py-3 bg-[#2563eb] text-white text-sm font-medium rounded-md hover:bg-[#1d4ed8] transition-colors"
          >
            {editingTask.taskId ? "Save changes" : "Add task"}
          </button>
          <button
            onClick={handleCloseModal}
            className="flex-1 py-3 border border-[#e5e5e5] text-[#1a1a1a] text-sm font-medium rounded-md hover:bg-[#f9f9f9] transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default modelpage;
