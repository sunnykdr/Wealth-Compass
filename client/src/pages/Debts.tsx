import { useState } from "react";
import { useFinance, Debt, DebtTransaction } from "@/lib/context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { UserPlus, ArrowUpRight, ArrowDownLeft, Check, History, Edit2, Trash2, MoreVertical, X, Plus } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function Debts() {
  const { debts, addPerson, updatePerson, removePerson, addDebtTransaction, updateDebtTransaction, removeDebtTransaction, accounts } = useFinance();
  const [isAddPersonOpen, setIsAddPersonOpen] = useState(false);
  const [newPersonName, setNewPersonName] = useState("");

  const handleAddPerson = () => {
    if (newPersonName) {
      addPerson(newPersonName);
      setNewPersonName("");
      setIsAddPersonOpen(false);
    }
  };

  const calculateBalances = (transactions: DebtTransaction[]) => {
    return transactions.reduce((acc, t) => {
      if (t.type === "borrowed") return acc - t.amount;
      if (t.type === "lent") return acc + t.amount;
      if (t.type === "i_paid") return acc + t.amount;
      if (t.type === "they_paid") return acc - t.amount;
      return acc;
    }, 0);
  };

  const totalNet = debts.reduce((sum, d) => sum + calculateBalances(d.transactions), 0);
  const totalYouOwe = debts.reduce((sum, d) => {
    const bal = calculateBalances(d.transactions);
    return bal < 0 ? sum + Math.abs(bal) : sum;
  }, 0);
  const totalOwedToYou = debts.reduce((sum, d) => {
    const bal = calculateBalances(d.transactions);
    return bal > 0 ? sum + bal : sum;
  }, 0);

  return (
    <div className="space-y-6 pt-16 md:pt-0 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Personal Ledger</h1>
          <p className="text-muted-foreground">Detailed track of loans, credits, and repayments.</p>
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-destructive">Total You Owe</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-destructive">AED {totalYouOwe.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-emerald-700 dark:text-emerald-400">Total Owed to You</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display text-emerald-700 dark:text-emerald-400">AED {totalOwedToYou.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="bg-primary text-primary-foreground border-none shadow-lg shadow-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium opacity-80">Net Position</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-display">
              {totalNet >= 0 ? '+' : '-'} AED {Math.abs(totalNet).toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Contacts Ledger</h2>
        <Accordion type="single" collapsible className="w-full space-y-2">
          {debts.map((person) => (
            <DebtPersonRow 
              key={person.id} 
              person={person} 
              onAddTx={addDebtTransaction} 
              onUpdateTx={updateDebtTransaction}
              onRemoveTx={removeDebtTransaction}
              onUpdatePerson={updatePerson}
              onRemovePerson={removePerson}
              calculateBalance={calculateBalances}
              accounts={accounts}
            />
          ))}
          {debts.length === 0 && (
            <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
              No contacts yet. Click "Add Person" to start.
            </div>
          )}
        </Accordion>
      </div>
    </div>
  );
}

function DebtPersonRow({ person, onAddTx, onUpdateTx, onRemoveTx, onUpdatePerson, onRemovePerson, calculateBalance, accounts }: any) {
  const [isTxOpen, setIsTxOpen] = useState(false);
  const [isEditPersonOpen, setIsEditPersonOpen] = useState(false);
  const [editName, setEditName] = useState(person.personName);
  const [editingTx, setEditingTx] = useState<any>(null);
  
  const balance = calculateBalance(person.transactions);
  const isClosed = balance === 0 && person.transactions.length > 0;

  const [txDetails, setTxDetails] = useState({ 
    amount: "", 
    type: "lent", 
    note: "", 
    date: format(new Date(), "yyyy-MM-dd"),
    accountId: ""
  });

  const handleSaveTx = () => {
    if (txDetails.amount) {
      const txData = {
        amount: parseFloat(txDetails.amount),
        type: txDetails.type as any,
        note: txDetails.note,
        date: txDetails.date,
        accountId: txDetails.accountId === "none" ? undefined : txDetails.accountId
      };

      if (editingTx) {
        onUpdateTx(person.id, editingTx.id, txData);
      } else {
        onAddTx(person.id, txData);
      }
      setIsTxOpen(false);
      setEditingTx(null);
      setTxDetails({ amount: "", type: "lent", note: "", date: format(new Date(), "yyyy-MM-dd"), accountId: "" });
    }
  };

  const openEditTx = (tx: any) => {
    setEditingTx(tx);
    setTxDetails({
      amount: tx.amount.toString(),
      type: tx.type,
      note: tx.note,
      date: tx.date,
      accountId: tx.accountId || ""
    });
    setIsTxOpen(true);
  };

  return (
    <AccordionItem value={person.id} className="border rounded-lg bg-card px-4">
      <div className="flex items-center">
        <AccordionTrigger className="hover:no-underline py-4 flex-1">
          <div className="flex items-center justify-between w-full pr-4">
            <div className="flex items-center gap-3">
              <div className="font-medium text-lg">{person.personName}</div>
              {isClosed && <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Closed</Badge>}
            </div>
            <div className="flex items-center gap-4">
              <div className={`text-right ${balance < 0 ? 'text-destructive' : balance > 0 ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                <div className="font-bold text-lg">
                  {balance === 0 ? 'Settled' : `${balance < 0 ? '-' : '+'} AED ${Math.abs(balance).toLocaleString()}`}
                </div>
                <div className="text-xs font-normal">
                  {balance < 0 ? 'I owe them' : balance > 0 ? 'Owes me' : 'Zero balance'}
                </div>
              </div>
            </div>
          </div>
        </AccordionTrigger>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setIsEditPersonOpen(true)}>
              <Edit2 className="h-4 w-4 mr-2" /> Edit Name
            </DropdownMenuItem>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <DropdownMenuItem className="text-destructive" onSelect={(e) => e.preventDefault()}>
                  <Trash2 className="h-4 w-4 mr-2" /> Delete Person
                </DropdownMenuItem>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete {person.personName}?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently remove this contact and all {person.transactions.length} transactions in their ledger. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onRemovePerson(person.id)} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Delete Everything</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <AccordionContent className="pt-2 pb-4 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Running Ledger</h3>
          <Dialog open={isTxOpen} onOpenChange={(o) => { if(!o) setEditingTx(null); setIsTxOpen(o); }}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="mr-2 h-4 w-4" /> Add Transaction
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingTx ? 'Edit Transaction' : 'New Transaction'}</DialogTitle>
                <DialogDescription>Record a new entry for {person.personName}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Date</Label>
                    <Input type="date" value={txDetails.date} onChange={(e) => setTxDetails({...txDetails, date: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label>Amount (AED)</Label>
                    <Input type="number" value={txDetails.amount} onChange={(e) => setTxDetails({...txDetails, amount: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Transaction Type</Label>
                  <Select value={txDetails.type} onValueChange={(v) => setTxDetails({...txDetails, type: v as any})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lent">I Lent Money (They owe more)</SelectItem>
                      <SelectItem value="borrowed">I Borrowed Money (I owe more)</SelectItem>
                      <SelectItem value="i_paid">I Paid Them (I owe less / They owe me more)</SelectItem>
                      <SelectItem value="they_paid">They Paid Me (They owe less / I owe them more)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Linked Account (Optional)</Label>
                  <Select value={txDetails.accountId} onValueChange={(v) => setTxDetails({...txDetails, accountId: v})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select account to update balance" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Don't update account</SelectItem>
                      {(accounts || []).map((a: any) => (
                        <SelectItem key={a.id} value={a.id}>{a.name} ({a.currency} {a.balance})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-[10px] text-muted-foreground mt-1 italic">Selecting an account will automatically add/reduce its balance.</p>
                </div>
                <div className="space-y-2">
                  <Label>Note</Label>
                  <Input placeholder="What was this for?" value={txDetails.note} onChange={(e) => setTxDetails({...txDetails, note: e.target.value})} />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleSaveTx}>{editingTx ? 'Update Entry' : 'Add Entry'}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="rounded-md border overflow-hidden">
          <div className="bg-muted/50 grid grid-cols-12 gap-2 p-2 text-xs font-bold uppercase tracking-wider text-muted-foreground border-b">
            <div className="col-span-3">Date</div>
            <div className="col-span-4">Type / Note</div>
            <div className="col-span-3 text-right">Amount</div>
            <div className="col-span-2"></div>
          </div>
          <div className="divide-y">
            {person.transactions.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm italic">No transactions recorded.</div>
            ) : (
              [...person.transactions].sort((a,b) => b.date.localeCompare(a.date)).map(t => (
                <div key={t.id} className="grid grid-cols-12 gap-2 p-3 items-center hover:bg-muted/30 transition-colors group">
                  <div className="col-span-3 text-sm">{format(parseISO(t.date), "dd MMM yy")}</div>
                  <div className="col-span-4">
                    <div className="text-sm font-medium leading-none mb-1">
                      {t.type === 'lent' && <span className="text-emerald-600">Lent</span>}
                      {t.type === 'borrowed' && <span className="text-destructive">Borrowed</span>}
                      {t.type === 'i_paid' && <span className="text-blue-600">I Paid</span>}
                      {t.type === 'they_paid' && <span className="text-amber-600">They Paid</span>}
                    </div>
                    <div className="text-xs text-muted-foreground truncate" title={t.note}>{t.note || '-'}</div>
                  </div>
                  <div className="col-span-3 text-right">
                    <div className={`font-bold ${['lent', 'i_paid'].includes(t.type) ? 'text-emerald-600' : 'text-destructive'}`}>
                      {['lent', 'i_paid'].includes(t.type) ? '+' : '-'} {t.amount.toLocaleString()}
                    </div>
                  </div>
                  <div className="col-span-2 flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditTx(t)}><Edit2 className="h-3 w-3" /></Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"><Trash2 className="h-3 w-3" /></Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Entry?</AlertDialogTitle>
                          <AlertDialogDescription>Remove this transaction from the ledger? The balance will recalculate.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => onRemoveTx(person.id, t.id)} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        {person.transactions.length > 0 && (
          <div className="flex justify-end p-2 text-xs text-muted-foreground italic">
            Last updated by {person.transactions[0]?.updatedBy} on {format(parseISO(person.transactions[0]?.updatedAt), "dd MMM, HH:mm")}
          </div>
        )}
      </AccordionContent>

      <Dialog open={isEditPersonOpen} onOpenChange={setIsEditPersonOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit Contact Name</DialogTitle></DialogHeader>
          <div className="py-4 space-y-2">
            <Label>New Name</Label>
            <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
          </div>
          <DialogFooter>
            <Button onClick={() => { onUpdatePerson(person.id, editName); setIsEditPersonOpen(false); }}>Update Name</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AccordionItem>
  );
}
