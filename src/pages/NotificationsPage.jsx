import React from "react";
import { Bell } from "lucide-react";

const NotificationsPage = () => {
  return (
    <div className="container max-w-4xl py-8">
      <h1 className="text-3xl font-bold mb-8">Notifications</h1>
      <div className="space-y-4">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-start gap-4">
            <Bell className="h-5 w-5 text-primary mt-1" />
            <div>
              <h3 className="font-semibold">New Event: Annual Alumni Reunion</h3>
              <p className="text-gray-600">Join us for our annual alumni gathering with networking, food, and entertainment.</p>
              <span className="text-sm text-gray-500">2 hours ago</span>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-start gap-4">
            <Bell className="h-5 w-5 text-primary mt-1" />
            <div>
              <h3 className="font-semibold">Job Posted: Senior Software Engineer</h3>
              <p className="text-gray-600">New job opportunity at Tech Innovations Inc.</p>
              <span className="text-sm text-gray-500">1 day ago</span>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-start gap-4">
            <Bell className="h-5 w-5 text-primary mt-1" />
            <div>
              <h3 className="font-semibold">Community Update</h3>
              <p className="text-gray-600">Your post received 5 new likes</p>
              <span className="text-sm text-gray-500">2 days ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;