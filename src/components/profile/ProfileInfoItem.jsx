import React from "react";

const ProfileInfoItem = React.memo(({ icon: Icon, label, value }) => {
  if (!value && value !== 0) return null; 
  return (
    <div className="flex items-start text-gray-600 dark:text-gray-300 py-1">
      <Icon className="h-5 w-5 mr-3 text-primary shrink-0 mt-0.5" />
      <div className="flex flex-col">
        <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
        <span className="font-medium text-gray-700 dark:text-gray-200">{value}</span>
      </div>
    </div>
  );
});
ProfileInfoItem.displayName = 'ProfileInfoItem';

export default ProfileInfoItem;