import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Building2, PlusCircle, Globe } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

export default function Companies() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [newCompany, setNewCompany] = useState({ name: '', website: '', industry: '' });

  const fetchCompanies = () => {
    fetch('http://localhost:8000/api/v1/companies')
      .then(res => res.json())
      .then(data => setCompanies(data))
      .catch(console.error);
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('http://localhost:8000/api/v1/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCompany)
      });
      fetchCompanies(); // refresh list
      setNewCompany({ name: '', website: '', industry: '' }); // reset form
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Companies & Drives</h1>
          <p className="text-slate-500 mt-1">Manage recruiting companies and their placement drives.</p>
        </div>
        
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-indigo-600 hover:bg-indigo-700">
              <PlusCircle className="mr-2 h-4 w-4" /> Add Company
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Company</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Company Name</label>
                <Input required value={newCompany.name} onChange={e => setNewCompany({...newCompany, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Website</label>
                <Input value={newCompany.website} onChange={e => setNewCompany({...newCompany, website: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Industry</label>
                <Input value={newCompany.industry} onChange={e => setNewCompany({...newCompany, industry: e.target.value})} />
              </div>
              <Button type="submit" className="w-full">Save Company</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {companies.map(company => (
          <Card key={company.id} className="hover:border-indigo-200 transition-colors">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="h-8 w-8 rounded bg-indigo-100 flex items-center justify-center text-indigo-700">
                  <Building2 className="h-4 w-4" />
                </div>
                {company.name}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-600 space-y-2">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-slate-400" /> {company.website || 'No website'}
              </div>
              <div className="mt-4 pt-4 border-t flex justify-between items-center">
                <span className="text-xs font-medium bg-slate-100 px-2 py-1 rounded text-slate-600">
                  {company.industry || 'General'}
                </span>
                <Button variant="link" className="h-auto p-0 text-indigo-600">Manage Drives &rarr;</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
