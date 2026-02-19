import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { FileSpreadsheet, Lock, LogOut } from "lucide-react";

export default function Settings() {
  return (
    <div className="space-y-6 pt-16 md:pt-0 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage application preferences and integrations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Data Integration</CardTitle>
            <CardDescription>Connect external services</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg bg-card">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 p-2 rounded text-green-700">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-medium">Google Sheets</div>
                  <div className="text-xs text-muted-foreground">Sync data to/from Sheets</div>
                </div>
              </div>
              <Button variant="outline" size="sm" disabled>Coming Soon</Button>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg bg-card">
              <div className="flex items-center gap-3">
                <div className="bg-blue-100 p-2 rounded text-blue-700">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-medium">Export CSV</div>
                  <div className="text-xs text-muted-foreground">Download all transaction data</div>
                </div>
              </div>
              <Button variant="outline" size="sm">Export</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Security</CardTitle>
            <CardDescription>Manage access and accounts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Require Login</Label>
                <div className="text-xs text-muted-foreground">Force re-login after 30 mins</div>
              </div>
              <Switch checked={true} />
            </div>
             <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">Wife's Access</Label>
                <div className="text-xs text-muted-foreground">Allow wife to edit budgets</div>
              </div>
              <Switch checked={true} />
            </div>
            <Button variant="destructive" className="w-full mt-4">
              <LogOut className="mr-2 h-4 w-4" /> Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
