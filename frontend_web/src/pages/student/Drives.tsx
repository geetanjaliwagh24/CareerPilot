import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Building2, MapPin, IndianRupee, Clock, ChevronRight } from 'lucide-react';

export default function Drives() {
  const [drives, setDrives] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In real app, fetch with auth token
    fetch('http://localhost:8000/api/v1/drives')
      .then(res => res.json())
      .then(data => {
        setDrives(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-8 flex justify-center">Loading drives...</div>;

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Placement Drives</h1>
          <p className="text-slate-500 mt-1">Discover and apply to open opportunities.</p>
        </div>
      </div>

      {drives.length === 0 ? (
        <Card className="bg-slate-50 border-dashed text-center py-12">
          <CardContent className="text-slate-500">
            <Building2 className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <p>No active placement drives right now.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {drives.map(drive => (
            <Card key={drive.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg font-bold text-slate-800">{drive.job_title}</CardTitle>
                    <div className="text-indigo-600 font-medium text-sm mt-1 flex items-center gap-1">
                      <Building2 className="h-4 w-4" /> Company ID: {drive.company_id}
                    </div>
                  </div>
                  <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Open</Badge>
                </div>
              </CardHeader>
              <CardContent className="pb-4">
                <div className="space-y-2 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" /> {drive.work_location || 'Not specified'}
                  </div>
                  <div className="flex items-center gap-2">
                    <IndianRupee className="h-4 w-4 text-slate-400" /> {drive.salary_package || 'Disclosed later'}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-slate-400" /> {drive.employment_type || 'Full Time'}
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t flex gap-2">
                  <Badge variant="outline" className="text-slate-500">CGPA: {drive.min_cgpa}+</Badge>
                  <Badge variant="outline" className="text-slate-500">Backlogs: {drive.max_backlogs}</Badge>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full bg-slate-900 hover:bg-slate-800">
                  View Details <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
