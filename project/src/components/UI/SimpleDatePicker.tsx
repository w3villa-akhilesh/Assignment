import React from 'react';
import DatePicker from 'react-datepicker';
import { Calendar } from 'lucide-react';
import 'react-datepicker/dist/react-datepicker.css';

interface SimpleDatePickerProps {
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  placeholder?: string;
}

export const SimpleDatePicker: React.FC<SimpleDatePickerProps> = ({
  selectedDate,
  onDateChange,
  placeholder = "Select Date"
}) => {
  return (
    <div className="relative">
      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 z-10" />
      <DatePicker
        selected={selectedDate}
        onChange={onDateChange}
        placeholderText={placeholder}
        maxDate={new Date()}
        className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#40518A] focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
        calendarClassName="dark:bg-gray-800 dark:text-white"
      />
    </div>
  );
};