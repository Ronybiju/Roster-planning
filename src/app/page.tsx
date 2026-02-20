"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CalendarDays, Clock, Download, Plus, Store, Trash2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

// Data types
type Shift = {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
};

// Roster stores number of staff for a shift on a given day
// { shiftId: { day: count } }
type Roster = {
  [shiftId: number]: {
    [day: string]: number;
  };
};

// SM Roster stores number of SMs for a given day
// { day: count }
type SmRoster = {
  [day: string]: number;
};

const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const initialShifts: Shift[] = [
    { id: 1, name: "6 to 4", startTime: "06:00", endTime: "16:00" },
    { id: 2, name: "6 to 10 & 4 to 10", startTime: "06:00", endTime: "22:00" },
    { id: 3, name: "10 to 8", startTime: "10:00", endTime: "20:00" },
    { id: 4, name: "12 to 10", startTime: "12:00", endTime: "22:00" },
    { id: 5, name: "6 to 12 & 4 to 8", startTime: "06:00", endTime: "20:00" },
    { id: 6, name: "6 to 12 & 6 to 10", startTime: "06:00", endTime: "22:00" },
    { id: 7, name: "7 to 12 & 4 to 9", startTime: "07:00", endTime: "21:00" },
    { id: 8, name: "8 to 6", startTime: "08:00", endTime: "18:00" },
];

export default function Home() {
  const [storeName, setStoreName] = useState("My Awesome Store");
  const [smCount, setSmCount] = useState(1);
  const [staffCount, setStaffCount] = useState(7);

  const [shifts, setShifts] = useState<Shift[]>(initialShifts);
  const [newShift, setNewShift] = useState({ name: "", startTime: "", endTime: "" });

  const [roster, setRoster] = useState<Roster>({
      1: { Monday: 2, Tuesday: 2, Wednesday: 2, Thursday: 2, Friday: 2, Saturday: 2, Sunday: 2 },
      2: { Monday: 0, Tuesday: 0, Wednesday: 0, Thursday: 0, Friday: 0, Saturday: 0, Sunday: 0 },
      3: { Monday: 0, Tuesday: 0, Wednesday: 0, Thursday: 2, Friday: 0, Saturday: 0, Sunday: 0 },
      4: { Monday: 3, Tuesday: 3, Wednesday: 3, Thursday: 3, Friday: 3, Saturday: 3, Sunday: 3 },
      5: { Monday: 0, Tuesday: 0, Wednesday: 0, Thursday: 0, Friday: 0, Saturday: 0, Sunday: 0 },
      6: { Monday: 1, Tuesday: 1, Wednesday: 1, Thursday: 1, Friday: 1, Saturday: 1, Sunday: 1 },
      7: { Monday: 2, Tuesday: 2, Wednesday: 2, Thursday: 2, Friday: 2, Saturday: 2, Sunday: 2 },
      8: { Monday: 2, Tuesday: 2, Wednesday: 2, Thursday: 2, Friday: 2, Saturday: 2, Sunday: 2 },
  });

  const smShift = { id: 99, name: "SM-12 to 10", startTime: "12:00", endTime: "22:00" };
  const [smRoster, setSmRoster] = useState<SmRoster>({
      Monday: 1, Tuesday: 1, Wednesday: 1, Thursday: 1, Friday: 1, Saturday: 0, Sunday: 1
  });

  const handleAddShift = () => {
    if (newShift.name && newShift.startTime && newShift.endTime) {
      setShifts([...shifts, { ...newShift, id: Date.now() }]);
      setNewShift({ name: "", startTime: "", endTime: "" });
    }
  };

  const handleRemoveShift = (id: number) => {
    setShifts(shifts.filter((shift) => shift.id !== id));
    setRoster(prev => {
        const newRoster = {...prev};
        delete newRoster[id];
        return newRoster;
    });
  };

  const handleRosterChange = (shiftId: number, day: string, value: string) => {
    const count = parseInt(value, 10);
    if (isNaN(count) || count < 0) return;

    setRoster((prevRoster) => {
      const newRoster = { ...prevRoster };
      if (!newRoster[shiftId]) {
        newRoster[shiftId] = {};
      }
      newRoster[shiftId][day] = count;
      return newRoster;
    });
  };

  const handleSmRosterChange = (day: string, value: string) => {
    const count = parseInt(value, 10);
    if (isNaN(count) || count < 0) return;

    setSmRoster(prev => ({...prev, [day]: count}));
  }

  const handleDownloadCsv = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += `No of Staff - Roster for ${storeName}\n`;
    const headers = ["Shift Timings", ...daysOfWeek].join(",");
    csvContent += headers + "\r\n";

    shifts.forEach(shift => {
      const row = [`"${shift.name}"`];
      daysOfWeek.forEach(day => {
        const count = roster[shift.id]?.[day] || 0;
        row.push(String(count));
      });
      csvContent += row.join(",") + "\r\n";
    });

    csvContent += "\r\n"; // empty line for separation

    // SM shift
    const smRow = [`"${smShift.name}"`];
    daysOfWeek.forEach(day => {
      const count = smRoster[day] || 0;
      smRow.push(String(count));
    });
    csvContent += smRow.join(",") + "\r\n";
    
    csvContent += "\r\n"; // empty line

    // Other staff count
    const otherStaffCountsRow = ["Other staff count"];
    const dailyOtherStaffCounts = daysOfWeek.map(day => {
        return shifts.reduce((total, shift) => total + (roster[shift.id]?.[day] || 0), 0);
    });
    otherStaffCountsRow.push(...dailyOtherStaffCounts.map(String));
    csvContent += otherStaffCountsRow.join(",") + "\r\n";

    // Total staff count
    const totalStaffCountsRow = ["Total staff count"];
    const dailyTotalStaffCounts = dailyOtherStaffCounts.map((count, i) => count + (smRoster[daysOfWeek[i]] || 0));
    totalStaffCountsRow.push(...dailyTotalStaffCounts.map(String));
    csvContent += totalStaffCountsRow.join(",") + "\r\n";

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `roster_${storeName.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const dailyOtherStaffCounts = daysOfWeek.map(day => {
    return shifts.reduce((total, shift) => total + (roster[shift.id]?.[day] || 0), 0);
  });
  
  const dailyTotalStaffCounts = dailyOtherStaffCounts.map((count, i) => count + (smRoster[daysOfWeek[i]] || 0));

  const totalWeeklyShifts = dailyTotalStaffCounts.reduce((sum, count) => sum + count, 0);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="p-4 border-b bg-card">
        <h1 className="text-3xl font-bold font-headline flex items-center gap-2 text-primary-foreground">
          <CalendarDays className="text-primary"/>
          RosterWise
        </h1>
        <p className="text-muted-foreground">The smart and simple way to manage your team's schedule.</p>
      </header>
      <main className="p-4 md:p-8 grid gap-8">
        <div className="grid md:grid-cols-2 gap-8 items-start">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Store />Store Setup</CardTitle>
                    <CardDescription>Enter your store's details and staff counts.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="store-name">Store Name</Label>
                        <Input id="store-name" value={storeName} onChange={(e) => setStoreName(e.target.value)} placeholder="e.g. Downtown Cafe" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="sm-count">No of SMs</Label>
                            <Input id="sm-count" type="number" value={smCount} onChange={(e) => setSmCount(parseInt(e.target.value, 10) || 0)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="staff-count">No of Staff</Label>
                            <Input id="staff-count" type="number" value={staffCount} onChange={(e) => setStaffCount(parseInt(e.target.value, 10) || 0)} />
                        </div>
                    </div>
                </CardContent>
                <CardFooter>
                    <p className="text-sm text-muted-foreground">
                        Total staff in store: <span className="font-bold text-foreground">{smCount + staffCount}</span>
                    </p>
                </CardFooter>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Clock />Shift Timings</CardTitle>
                    <CardDescription>Define the shifts for your store.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                        {shifts.map(shift => (
                            <div key={shift.id} className="flex items-center gap-2 bg-muted p-2 rounded-md">
                                <span className="font-semibold flex-1">{shift.name}</span>
                                <span className="text-sm text-muted-foreground">{shift.startTime} - {shift.endTime}</span>
                                <Button variant="ghost" size="icon" className="shrink-0" onClick={() => handleRemoveShift(shift.id)}>
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                            </div>
                        ))}
                    </div>
                    <Separator/>
                    <div className="flex gap-2 items-end">
                        <div className="flex-1 space-y-1">
                            <Label htmlFor="shift-name">Shift Name</Label>
                            <Input id="shift-name" value={newShift.name} onChange={(e) => setNewShift({...newShift, name: e.target.value})} placeholder="e.g. Night"/>
                        </div>
                        <div className="space-y-1 w-28">
                            <Label htmlFor="start-time">Start</Label>
                            <Input id="start-time" type="time" value={newShift.startTime} onChange={(e) => setNewShift({...newShift, startTime: e.target.value})}/>
                        </div>
                        <div className="space-y-1 w-28">
                            <Label htmlFor="end-time">End</Label>
                            <Input id="end-time" type="time" value={newShift.endTime} onChange={(e) => setNewShift({...newShift, endTime: e.target.value})}/>
                        </div>
                        <Button onClick={handleAddShift} size="icon" className="shrink-0"><Plus className="h-4 w-4" /></Button>
                    </div>
                </CardContent>
            </Card>
        </div>

        <Card>
            <CardHeader>
                <div className="flex flex-wrap justify-between items-center gap-4">
                    <div>
                        <CardTitle className="flex items-center gap-2">No of Staff</CardTitle>
                        <CardDescription>Define the number of staff required for each shift.</CardDescription>
                    </div>
                    <Button onClick={handleDownloadCsv}><Download className="mr-2 h-4 w-4" /> Download CSV</Button>
                </div>
            </CardHeader>
            <CardContent>
                <div className="border rounded-lg overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[200px] min-w-[200px]">Shift Timings</TableHead>
                            {daysOfWeek.map(day => (
                                <TableHead key={day} className="w-[100px] text-center">{day}</TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {shifts.map(shift => (
                            <TableRow key={shift.id}>
                                <TableCell className="font-medium">{shift.name}</TableCell>
                                {daysOfWeek.map(day => (
                                    <TableCell key={day}>
                                        <Input
                                            type="number"
                                            min={0}
                                            className="w-16 text-center mx-auto"
                                            value={roster[shift.id]?.[day] ?? 0}
                                            onChange={(e) => handleRosterChange(shift.id, day, e.target.value)}
                                        />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                        <TableRow><TableCell colSpan={daysOfWeek.length + 1} className="p-2 bg-transparent"></TableCell></TableRow>
                        <TableRow>
                            <TableCell className="font-medium">{smShift.name}</TableCell>
                             {daysOfWeek.map(day => (
                                <TableCell key={day}>
                                    <Input
                                        type="number"
                                        min={0}
                                        className="w-16 text-center mx-auto"
                                        value={smRoster[day] || 0}
                                        onChange={(e) => handleSmRosterChange(day, e.target.value)}
                                    />
                                </TableCell>
                            ))}
                        </TableRow>
                        <TableRow><TableCell colSpan={daysOfWeek.length + 1} className="p-2 bg-transparent"></TableCell></TableRow>

                        <TableRow className="bg-muted/50 font-medium">
                            <TableCell>Other staff count</TableCell>
                            {dailyOtherStaffCounts.map((count, i) => (
                                <TableCell key={daysOfWeek[i]} className="text-center">{count}</TableCell>
                            ))}
                        </TableRow>
                         <TableRow className="bg-muted font-bold">
                            <TableCell>Total staff count</TableCell>
                            {dailyTotalStaffCounts.map((count, i) => (
                                <TableCell key={daysOfWeek[i]} className="text-center">{count}</TableCell>
                            ))}
                        </TableRow>
                    </TableBody>
                </Table>
                </div>
            </CardContent>
            <CardFooter>
                 <p className="text-sm text-muted-foreground">Total assigned staff slots for the week: <span className="font-bold text-foreground">{totalWeeklyShifts}</span></p>
            </CardFooter>
        </Card>
      </main>
    </div>
  );
}
