import { useState } from "react";
import { useFinance, Debt } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { UserPlus, ArrowUpRight, ArrowDownLeft, Check, History } from "lucide-react";
import { format } from "date-fns";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function Debts() {
  const { debts, addPerson, addDebtTransaction } = useFinance();
  const [isAddPersonOpen, setIsAddPersonOpen] = useState(false);
  const [newPersonName, setNewPersonName] = useState("");

  const handleAddPerson = () => {
    if (newPersonName) {
      addPerson(newPersonName);
      setNewPersonName("");
      setIsAddPersonOpen(false);
    }
  };

  // Stats
  const totalYouOwe = debts.reduce((sum, d) => 
    sum + d.transactions.filter(t => t.type === "borrowed" && !t.isSettled).reduce((s, t) => s + t.amount, 0), 0
  );
  
  const totalOwedToYou = debts.reduce((sum, d) => 
    sum + d.transactions.filter(t => t.type === "lent" && !t.isSettled).reduce((s, t) => s + t.amount, 0), 0
  );

  return (
    <div className="space-y-6 pt-16 md:pt-0 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Debts & Credits Ledger</h1>
          <p className="text-muted-foreground">Keep track of personal loans and borrowings.</p>
        </div>
        <Dialog open={isAddPersonOpen} onOpenChange={setIsAddPersonOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="mr-2 h-4 w-4" /> Add Person
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Contact</DialogTitle>
            </DialogHeader>
            <div className="py-4 space-y-2">
              <Label>Name</Label>
              <Input placeholder="e.g. John Doe" value={newPersonName} onChange={(e) => setNewPersonName(e.target.value)} />
            </div>
            <DialogFooter>
              <Button onClick={handleAddPerson}>Add Contact</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-destructive">Total You Owe</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display text-destructive">AED {totalYouOwe.toLocaleString()}</div>
            <p className="text-xs text-destructive/70 mt-1">To be paid back</p>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-emerald-700 dark:text-emerald-400">Total Owed to You</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-display text-emerald-700 dark:text-emerald-400">AED {totalOwedToYou.toLocaleString()}</div>
            <p className="text-xs text-emerald-700/70 dark:text-emerald-400/70 mt-1">To be collected</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Contacts Ledger</h2>
        <Accordion type="single" collapsible className="w-full space-y-2">
          {debts.map((person) => (
            <DebtPersonRow key={person.id} person={person} addTransaction={addDebtTransaction} />
          ))}
        </Accordion>
      </div>
    </div>
  );
}

function DebtPersonRow({ person, addTransaction }: { person: Debt, addTransaction: any }) {
  const [isTxOpen, setIsTxOpen] = useState(false);
  const [txDetails, setTxDetails] = useState({ amount: "", type: "lent", note: "" });

  const youOwe = person.transactions.filter(t => t.type === "borrowed" && !t.isSettled).reduce((s, t) => s + t.amount, 0);
  const owedToYou = person.transactions.filter(t => t.type === "lent" && !t.isSettled).reduce((s, t) => s + t.amount, 0);
  const netBalance = owedToYou - youOwe;

  const handleAddTx = () => {
    if (txDetails.amount) {
      addTransaction(person.id, parseFloat(txDetails.amount), txDetails.type, txDetails.note);
      setIsTxOpen(false);
      setTxDetails({ amount: "", type: "lent", note: "" });
    }
  };

  return (
    <AccordionItem value={person.id} className="border rounded-lg bg-card px-4">
      <AccordionTrigger className="hover:no-underline py-4">
        <div className="flex items-center justify-between w-full pr-4">
          <div className="font-medium text-lg">{person.personName}</div>
          <div className="flex items-center gap-4">
            <div className={`text-right ${netBalance < 0 ? 'text-destructive' : 'text-emerald-600'}`}>
              <div className="font-bold text-lg">
                {netBalance < 0 ? '-' : '+'} AED {Math.abs(netBalance).toLocaleString()}
              </div>
              <div className="text-xs text-muted-foreground font-normal">
                {netBalance < 0 ? 'You owe' : 'Owes you'}
              </div>
            </div>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="pt-2 pb-4 space-y-4">
        <div className="flex justify-end">
          <Dialog open={isTxOpen} onOpenChange={setIsTxOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline">
                <History className="mr-2 h-4 w-4" /> Add Record
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Transaction with {person.personName}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={txDetails.type} onValueChange={(v) => setTxDetails({...txDetails, type: v as any})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lent">I Lent (They Owe Me)</SelectItem>
                      <SelectItem value="borrowed">I Borrowed (I Owe Them)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Amount (AED)</Label>
                  <Input type="number" value={txDetails.amount} onChange={(e) => setTxDetails({...txDetails, amount: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Note</Label>
                  <Input placeholder="Reason..." value={txDetails.note} onChange={(e) => setTxDetails({...txDetails, note: e.target.value})} />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAddTx}>Save Record</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-2">
          {person.transactions.length === 0 ? (
             <div className="text-center text-muted-foreground py-2 italic text-sm">No history yet.</div>
          ) : (
             person.transactions.map(t => (
               <div key={t.id} className={`flex items-center justify-between p-3 rounded-md border ${t.isSettled ? 'opacity-50 bg-muted' : 'bg-card'}`}>
                 <div className="flex items-center gap-3">
                   <div className={`p-2 rounded-full ${t.type === 'lent' ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                     {t.type === 'lent' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                   </div>
                   <div>
                     <div className="font-medium">{t.note || (t.type === 'lent' ? 'Lent money' : 'Borrowed money')}</div>
                     <div className="text-xs text-muted-foreground">{t.date}</div>
                   </div>
                 </div>
                 <div className="flex items-center gap-3">
                   <div className={`font-bold ${t.type === 'lent' ? 'text-emerald-600' : 'text-destructive'}`}>
                     AED {t.amount.toLocaleString()}
                   </div>
                   {!t.isSettled && (
                     <Button size="icon" variant="ghost" className="h-6 w-6" title="Mark Settled">
                       <Check className="w-4 h-4" />
                     </Button>
                   )}
                 </div>
               </div>
             ))
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
