import { IoClose } from "react-icons/io5";

const RelativeDateModal = ({
  isOpen,
  onClose,
  onApply,
  filter,
  setFilter,
}) => {
  if (!isOpen) return null;

  const isCurrent = filter.direction === "current";

  const handleReset = () => {
    setFilter({ direction: "", number: "", unit: "" });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-40 flex justify-center items-center">
      <div className="relative bg-white px-6 py-4 rounded-md shadow-lg w-[90vw] max-w-[460px] min-h-[220px]">
        {/* Close Icon */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-red-500"
        >
          <IoClose size={24} />
        </button>

        <h2 className="text-lg text-black font-semibold mb-3 text-center">
          Relative Date Filter
        </h2>

        <div className="flex gap-4 items-center justify-between mb-6">
          {/* Direction Select */}
          <select
            className="border border-gray-300 rounded px-3 py-2 w-[30%]"
            value={filter.direction}
            onChange={(e) => {
              const newDirection = e.target.value;
              if (newDirection === "current") {
                setFilter((prev) => ({ ...prev, direction: newDirection, number: 1 }));
              } else {
                setFilter((prev) => ({ ...prev, direction: newDirection, number: "" }));
              }
            }}
          >
            <option value="">Direction</option>
            <option value="current">Current</option>
            <option value="next">Next</option>
            <option value="last">Last</option>
          </select>

          {/* Number Input */}
          <input
            type="number"
            className={`border border-gray-300 rounded w-[30%] h-10 text-center ${
              isCurrent ? "bg-gray-100 text-gray-500 cursor-not-allowed" : "" }`}
            value={isCurrent ? 1 : filter.number}
            onChange={(e) =>
              setFilter((prev) => ({ ...prev, number: e.target.value }))
            }
            placeholder="Input Number"
            disabled={isCurrent}
          />

          {/* Unit Select */}
          <select
            className="border border-gray-300 rounded px-3 py-2 w-[30%]"
            value={filter.unit}
            onChange={(e) =>
              setFilter((prev) => ({ ...prev, unit: e.target.value }))
            }
          >
            <option value="">Unit</option>
            <option value="day">Day</option>
            <option value="month">Month</option>
            <option value="calendarYear">Calendar Year</option>
            <option value="financialYear">Financial Year</option>
          </select>
        </div>

        {/* Bottom Buttons */}
        <div className="mt-32 flex justify-between pt-6 border-t border-gray-300">
          <button
            onClick={handleReset}
            className="text-red-700 border border-red-400 px-4 py-1 rounded hover:bg-orange-100"
          >
            Reset
          </button>

          <button
            onClick={() => {
              onApply();
              handleReset();
              onClose();
            }}
            className="bg-blue-500 text-white px-4 py-1 rounded hover:border-2 hover:border-blue-900"
            disabled={!filter.direction || !filter.unit || (!filter.number && !isCurrent)}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
};

export default RelativeDateModal;
