import React, { useState } from 'react';
import DatePicker from 'react-datepicker';
import { Calendar } from 'lucide-react';
import 'react-datepicker/dist/react-datepicker.css';

interface SimpleDateRangePickerProps {
  startDate: Date;
  endDate: Date;
  onStartDateChange: (date: Date) => void;
  onEndDateChange: (date: Date) => void;
  placeholder?: string;
}

export const SimpleDateRangePicker: React.FC<SimpleDateRangePickerProps> = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  placeholder = "Select Date Range"
}) => {
  const handleStartDateChange = (date: Date | null) => {
    if (date) {
      onStartDateChange(date);
    }
  };

  const handleEndDateChange = (date: Date | null) => {
    if (date) {
      onEndDateChange(date);
    }
  };

  // Check if both dates are the same (single date selection)
  const isSameDate = startDate.toDateString() === endDate.toDateString();

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
      <div className="flex items-center space-x-2 w-full sm:w-auto">
        <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
        {isSameDate ? (
          <span className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">Date:</span>
        ) : (
          <span className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">From:</span>
        )}
        <DatePicker
          selected={startDate}
          onChange={handleStartDateChange}
          maxDate={endDate}
          className="flex-1 sm:flex-none px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#40518A] focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm min-w-[120px]"
          calendarClassName="dark:bg-gray-800 dark:text-white"
          dateFormat="MM/dd/yyyy"
          placeholderText={isSameDate ? "Select Date" : "Start Date"}
        />
      </div>
      
      {!isSameDate && (
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <span className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">To:</span>
          <DatePicker
            selected={endDate}
            onChange={handleEndDateChange}
            minDate={startDate}
            maxDate={new Date()}
            className="flex-1 sm:flex-none px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-[#40518A] focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm min-w-[120px]"
            calendarClassName="dark:bg-gray-800 dark:text-white"
            dateFormat="MM/dd/yyyy"
            placeholderText="End Date"
          />
        </div>
      )}
    </div>
  );
}; 