import React, { useEffect } from "react";
import { BiLoaderAlt } from "react-icons/bi";
import { BsExclamationTriangleFill } from "react-icons/bs";
import { useSelector } from "react-redux";

const ApprovalModal = ({
  isOpen,
  onClose,
  onConfirm,
  confirmBtnText,
  transactionData,
  header = "Confirm Action",
  actionType = "info", // Default action type
}) => {
  const { updateStatus } = useSelector((state) => state.reconciliation);

  const reconcileStatus = transactionData?.reconciliation?.reconcileStatus;

  useEffect(() => {
    if (['completed', 'failed'].includes(updateStatus)) { onClose() }
  }, [updateStatus])

  if (!isOpen) return null;

  // Define button styles based on actionType
  const actionTypeStyles = {
    info: "bg-blue-600 hover:bg-blue-700 focus:ring-blue-400",
    success: "bg-green-600 hover:bg-green-700 focus:ring-green-400",
    warning: "bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-400",
    danger: "bg-red-600 hover:bg-red-700 focus:ring-red-400",
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm();
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <form onSubmit={handleSubmit} className="bg-white rounded-lg w-full max-w-lg p-8 shadow-2xl transform transition-all duration-300 scale-100">
        <h2 className="text-2xl font-semibold text-gray-800 mb-1">{header}</h2>
        <p className="text-gray-600 text-sm mb-6">
          {reconcileStatus === "RECONCILED_WITH_MAJOR_REQUESTED" ? "Please review the major transaction updates before approving."
            : "Review the Rejection Details Before Approval"
          }
        </p>

        {reconcileStatus === "RECONCILED_WITH_MAJOR_REQUESTED" ?
          <table className="w-full border-collapse border border-gray-200">
            <thead>
              <tr className="bg-gray-100">
                <th className="text-sm p-2 border border-gray-200">Previous</th>
                <th className="text-sm p-2 border border-gray-200">Latest</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 border border-gray-200 text-sm">{transactionData?.amount}</td>
                <td className="p-2 border border-gray-200">
                  {transactionData?.reconciliation?.amount ? <span className="bg-green-100 text-green-600 rounded-full px-2 py-1 text-sm">{transactionData?.reconciliation?.amount}</span>
                    : <span className="bg-gray-100 rounded-full px-2 py-1 text-sm">Unchanged</span>}
                </td>
              </tr>
              <tr>
                <td className="p-2 border border-gray-200 text-sm">{transactionData?.schemeName}</td>
                <td className="p-2 border border-gray-200">
                  {transactionData?.reconciliation?.schemeName ? <span className="bg-green-100 text-green-600 rounded-full px-2 py-1 text-sm">{transactionData?.reconciliation?.schemeName}</span>
                    : <span className="bg-gray-100 rounded-full px-2 py-1 text-sm">Unchanged</span>}
                </td>
              </tr>
              <tr>
                <td className="p-2 border border-gray-200 text-sm">{transactionData?.panNumber}</td>
                <td className="p-2 border border-gray-200">
                  {transactionData?.reconciliation?.panNumber ? <span className="bg-green-100 text-green-600 rounded-full px-2 py-1 text-sm">{transactionData?.reconciliation?.panNumber}</span>
                    : <span className="bg-gray-100 rounded-full px-2 py-1 text-sm">Unchanged</span>}
                </td>
              </tr>
            </tbody>
          </table>
          : <div className="bg-red-100 border-l-4 border-red-500 p-4 rounded-lg ">
            <div className="flex items-start gap-2">
              <BsExclamationTriangleFill className="h-6 w-6 text-red-600" />
              <div>
                <p className="text-red-700 font-semibold">This transaction has been flagged as rejected</p>
                <p className="text-gray-700">
                  <span className="font-medium">Reason:</span> {transactionData?.reconciliation?.note || "No reason provided"}
                </p>
              </div>
            </div>
          </div>

        }

        {/* Action Buttons */}
        <div className="flex justify-end mt-8 space-x-4">
          <button
            onClick={onClose}
            type="button"
            className="px-6 py-2 text-gray-700 bg-gray-100 rounded-lg shadow-sm hover:bg-gray-200 transition duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300"
          >
            Cancel
          </button>
          <button
            className={`px-6 py-2 min-w-28 text-white rounded-lg shadow-sm transition duration-200 focus:outline-none focus:ring-2 ${actionTypeStyles[actionType]}`}
          >
            {updateStatus === 'pending' ?
              <BiLoaderAlt className='text-lg animate-spin mx-auto' /> :
              confirmBtnText || "Confirm"
            }
          </button>
        </div>
      </form>
    </div>
  );
};

export default ApprovalModal;