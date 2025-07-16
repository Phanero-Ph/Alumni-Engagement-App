import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import HomepageEditor from "@/components/admin/HomepageEditor";

const AdminHomepageTab = () => {
  return (
    <Card>
      <CardContent className="pt-6">
        <HomepageEditor />
      </CardContent>
    </Card>
  );
};

export default AdminHomepageTab;