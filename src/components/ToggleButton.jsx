
const ToggleButton = ({ checked, onChange, label }) => {
  return (
    <label className="flex items-center gap-2 cursor-pointer">
      <span className="text-sm font-medium">{label}</span>
      
      <div className="relative">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="sr-only peer"
        />
        <div className="w-12 h-6 bg-gray-300 rounded-full peer peer-checked:bg-blue-600 transition-colors"></div>
        <div className="absolute left-1 top-1 w-5 h-4 bg-white rounded-full shadow peer-checked:translate-x-full transition-transform"></div>
      </div>
    </label>
  )
}

export default ToggleButton
