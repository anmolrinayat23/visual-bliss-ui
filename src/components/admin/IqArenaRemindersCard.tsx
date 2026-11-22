import { useCallback, useEffect, useState } from "react";
import { Download, Loader2, MessageCircle, RefreshCw } from "lucide-react";
import { isAxiosError } from "axios";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface Reminder {
  _id: string;
  name: string;
  whatsapp: string;
  signups: number;
  createdAt: string;
  updatedAt: string;
}

const authHeaders = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("adminToken")}` } });
const fmt = (d: string) =>
  new Date(d).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** "Not ready yet? Remind me on WhatsApp" sign-ups from the IQ Arena page. */
const IqArenaRemindersCard = () => {
  const [items, setItems] = useState<Reminder[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/user/iq-arena/reminders", { ...authHeaders(), params: { limit: 500 } });
      setItems(data.data || []);
      setTotal(data.pagination?.totalItems ?? 0);
    } catch (err) {
      const status = isAxiosError(err) ? err.response?.status : undefined;
      setError(status === 401 || status === 403 ? "Log in as admin to see reminder sign-ups." : "Could not load reminder sign-ups.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const downloadCsv = () => {
    const rows = [["Name", "WhatsApp", "Signed up", "Last updated", "Times signed up"]].concat(
      items.map((r) => [r.name, r.whatsapp, fmt(r.createdAt), fmt(r.updatedAt), String(r.signups)]),
    );
    // Prefix cells that start with = + - @ so spreadsheet apps don't treat them as formulas.
    const safe = (v: string) => (/^[=+\-@]/.test(v) ? `'${v}` : v);
    const csv = rows.map((r) => r.map((v) => `"${safe(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `iq-arena-whatsapp-reminders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="mb-8 border-orange-200">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-emerald-600" /> IQ Arena: WhatsApp reminder sign-ups
          </CardTitle>
          <CardDescription>
            Visitors who chose "Remind me" instead of registering. Send each of them one WhatsApp reminder before registration closes.
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={load} disabled={loading}>
            <RefreshCw className={`mr-1.5 h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </Button>
          <Button size="sm" onClick={downloadCsv} disabled={!items.length}>
            <Download className="mr-1.5 h-4 w-4" /> Download CSV
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>
        ) : error ? (
          <p className="text-sm text-muted-foreground">{error}</p>
        ) : !items.length ? (
          <p className="text-sm text-muted-foreground">No sign-ups yet.</p>
        ) : (
          <>
            <p className="mb-3 text-sm font-medium">{total} sign-up{total === 1 ? "" : "s"}</p>
            <div className="max-h-96 overflow-auto rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>WhatsApp</TableHead>
                    <TableHead>Signed up</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((r) => (
                    <TableRow key={r._id}>
                      <TableCell className="font-medium">{r.name}</TableCell>
                      <TableCell>
                        <a href={`https://wa.me/91${r.whatsapp}`} target="_blank" rel="noopener noreferrer" className="text-emerald-700 hover:underline">
                          {r.whatsapp}
                        </a>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{fmt(r.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default IqArenaRemindersCard;
