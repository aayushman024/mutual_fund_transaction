import React, { useState, useRef, useEffect } from "react";
import PortalDropdown from "./PortalDropdown";
import { CiStickyNote } from "react-icons/ci";
import { IoIosAddCircle } from "react-icons/io";
import { BiSolidPencil } from "react-icons/bi";
import { formatDateWithTime } from "../utils/formatDate";

const NoteDropdown = ({ handleProceed, existingNote, status, heightTopOffset = 0, hideInput = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef(null); // Reference to the button
  const [note, setNote] = useState("");
  const [notesList, setNotesList] = useState([]);
  //   useEffect(() => {
  //   console.log("Received notesList in frontend:", notesList);
  // }, [notesList]);

  useEffect(() => {
    let normalizedNotes = [];

    if (Array.isArray(existingNote)) {
      normalizedNotes = existingNote;
    } else if (typeof existingNote === "string" && existingNote.trim() !== "") {
      normalizedNotes = [{ note: existingNote }];
    } else if (typeof existingNote === "object" && existingNote !== null) {
      normalizedNotes = [existingNote];
    }
    // Sort newest first
    normalizedNotes = [...normalizedNotes].sort(
      (a, b) => new Date(b.editedAt || b.createdAt) - new Date(a.editedAt || a.createdAt)
    );

    setNotesList(normalizedNotes);
    setNote("");
  }, [existingNote])

  useEffect(() => {
    if (status === 'completed') {
      handleCloseDropdown()
    }
  }, [status])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (note.trim() === "") return;

    handleProceed(note)
    setNote("");
  }

  const handleToggleDropdown = () => {
    setNote("");
    setIsOpen((prev) => !prev);
  };

  const handleCloseDropdown = () => {
    setIsOpen(false);
    setNote("");
  };

  return (
    <div className="relative inline-block">
      <button
        ref={toggleRef} // Assign reference to the button
        onClick={handleToggleDropdown}
        className='relative px-2 py-2 bg-amber-400 text-white rounded-md focus:outline-none'
      >
        <CiStickyNote className={`text-xl ${isOpen ? 'text-black' : 'text-white'}`}/>
        {notesList.length > 0 ? (
          <BiSolidPencil
            className={`absolute top-[6px] right-[8px] bg-amber-400 rounded-full p-0 ${
              isOpen ? "text-black" : "text-white"
            } text-xs`}
          />
        ) : (
          <IoIosAddCircle
            className={`absolute top-[4px] right-[7px] bg-white rounded-full p-0 ${
              isOpen ? 'text-black' : 'text-green-500' } text-xs`} />
        )}
      </button>

      <PortalDropdown
        isOpen={isOpen}
        onClose={handleCloseDropdown}
        toggleRef={toggleRef} // Pass the reference to Dropdown
        heightTopOffset={heightTopOffset} // only for AT and TPR tab heightTopOffset is used and passed
      >
        <form onSubmit={handleSubmit}
          className="absolute -right-28 -top-6 bg-gray-100 border border-gray-400 rounded-xl shadow-md p-3 w-[32rem] flex flex-col gap-y-2"
          style={{ maxHeight: "36rem" }}
        >
          {/* Top Section - Previous Notes */}
          <div className="flex-1 overflow-y-auto max-h-[12rem] mb-1 ">
            {notesList.length > 0 ? (
              notesList.map((n, idx) => (
                <div key={n._id || idx}
                  className="bg-white border rounded-lg p-2 mb-2 shadow-sm border-gray-400"
                >
                  <p className="text-black text-xs font-medium">{n.note}</p>
                  <p className="text-[11px] text-gray-800 mt-1">
                    Added by <span className="font-semibold">{n.editedBy?.name || "Unknown"}</span> on{" "}
                    {formatDateWithTime(n.editedAt || n.createdAt)}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-800 italic font-medium">** No notes yet. **</p>
            )}
          </div>

          {/* Bottom Section */}
          <div className="flex flex-col gap-y-2">
           {!hideInput && (
            <>
            <label className="text-sm font-semibold text-gray-800 pl-1">Add a New Note</label>
            <textarea
              name="note"
              rows="2"
              required
              autoComplete='off'
              className='rounded-md p-1 mb-1 w-full outline-none resize-y overflow-y-auto max-h-36 text-sm border border-gray-300 placeholder:text-xs'
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write your note here..."
            />
            </>
           )}
            <div className='flex gap-x-3 justify-end'>
              <button
                onClick={handleCloseDropdown}
                type='button'
                className="border text-xs rounded-lg py-2 px-6 bg-white border-gray-500 text-gray-800 hover:bg-gray-200"
              >
                Close
              </button>
              {!hideInput && (
              <button
                type='submit' disabled={status === 'pending'}
                className="border text-xs rounded-lg py-2 px-6 bg-blue-600 hover:bg-blue-800 text-white"
              >
                {status === "pending" ? "Updating..." : "Add Note"}
              </button>
           )}
            </div>
          </div>
        </form>
      </PortalDropdown>
    </div>
  );
};

export default NoteDropdown;
