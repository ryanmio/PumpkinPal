import React, { useState, useCallback, useMemo, useId } from 'react';
import { differenceInCalendarDays, isValid } from 'date-fns';
import useMediaQuery from '../../utilities/useMediaQuery';
import { daysAfterPollination, sheetRows } from './measurementHistory';
import { useReactTable, getCoreRowModel, flexRender } from '@tanstack/react-table';
import { useRouter } from 'next/navigation';
import { doc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../../../firebase';
import { toast } from 'react-hot-toast';
import { showDeleteConfirmation } from '../../../components/ui/Alert';
import { trackError, trackUserEvent, GA_CATEGORIES, GA_ACTIONS } from '../../utilities/error-analytics';
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DropdownMenuTrigger, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuContent, DropdownMenu, DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu";
import MoreHorizontalIcon from '../../../public/icons/MoreHorizontalIcon';

const MeasurementsCard = ({ measurements, pumpkinId, pollinationDate, userPreferredUnit, pumpkin }) => {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(false); // State to track accordion expansion
  const tableId = useId();
  const compact = useMediaQuery('(max-width: 767px)');
  const [visibility, setVisibility] = useState({ desktop: { ott: false }, mobile: {
    endToEnd: false, sideToSide: false, circumference: false, ott: false,
  } });
  const mode = compact ? 'mobile' : 'desktop';
  const columnVisibility = visibility[mode];
  const setColumnVisibility = update => setVisibility(previous => ({
    ...previous,
    [mode]: typeof update === 'function' ? update(previous[mode]) : update,
  }));

  // Function to convert units from cm to in
  const convertCmToIn = (cm) => {
    const inches = parseFloat((cm / 2.54).toFixed(2));
    return Math.round(inches * 2) / 2; // Now returns a number rounded to the nearest 0.5
  };

  // Function to convert units fro// Function to convert units from in to cm
const convertInToCm = (inches) => {
  return parseFloat((inches * 2.54).toFixed(2));
};

  // Function to round to the nearest half
  const roundToNearestHalf = (value) => {
    return Math.round(value * 2) / 2;
  };

  // Function to calculate estimated weight
  const calculateEstimatedWeight = (endToEnd, sideToSide, circumference, measurementUnit) => {
    let ott = parseFloat(endToEnd) + parseFloat(sideToSide) + parseFloat(circumference);
    if (measurementUnit === 'cm') {
      ott /= 2.54;  // Convert cm to inches for the calculation
    }
    let weight = (((14.2 / (1 + 7.3 * Math.pow(2, -(ott) / 96))) ** 3 + (ott / 51) ** 2.91) - 8) * 0.993;
  
    // If weight is less than 0, set it to 0
    if (weight < 0) {
      weight = 0;
    }
  
    return weight;  // Return as a number, not rounded
  };

  const processedMeasurements = useMemo(() => {
    
    // First, convert all measurements
    const convertedMeasurements = measurements.map((measurement) => {
      const convertedMeasurement = { ...measurement };
  
      // Convert measurements to user's preferred unit
      if (userPreferredUnit === 'in' && measurement.measurementUnit === 'cm') {
        convertedMeasurement.endToEnd = convertCmToIn(measurement.endToEnd);
        convertedMeasurement.sideToSide = convertCmToIn(measurement.sideToSide);
        convertedMeasurement.circumference = convertCmToIn(measurement.circumference);
        // Recalculate the weight based on the converted measurements
        convertedMeasurement.estimatedWeight = calculateEstimatedWeight(
          convertedMeasurement.endToEnd,
          convertedMeasurement.sideToSide,
          convertedMeasurement.circumference,
          'in'
        );
      } else if (userPreferredUnit === 'cm' && measurement.measurementUnit === 'in') {
        convertedMeasurement.endToEnd = convertInToCm(measurement.endToEnd);
        convertedMeasurement.sideToSide = convertInToCm(measurement.sideToSide);
        convertedMeasurement.circumference = convertInToCm(measurement.circumference);
        // Recalculate the weight based on the converted measurements
        convertedMeasurement.estimatedWeight = calculateEstimatedWeight(
          convertedMeasurement.endToEnd,
          convertedMeasurement.sideToSide,
          convertedMeasurement.circumference,
          'cm'
        );
      }
  
      return convertedMeasurement;
    });
  
    // Then, calculate gain and daily gain
    const finalMeasurements = convertedMeasurements.map((measurement, index) => {
      if (index === 0) {
        measurement.gain = 0;
        measurement.dailyGain = 0;
      } else {
        const prevMeasurement = convertedMeasurements[index - 1];
        const gain = measurement.estimatedWeight - prevMeasurement.estimatedWeight;
        const daysBetween = differenceInCalendarDays(measurement.timestamp, prevMeasurement.timestamp);
        const dailyGain = daysBetween ? gain / daysBetween : 0;
        measurement.gain = gain;
        measurement.dailyGain = dailyGain;
      }
      return measurement;
    });
  
    return finalMeasurements;
  }, [measurements, userPreferredUnit]);


  const deleteMeasurement = useCallback((measurementId) => {
    showDeleteConfirmation('Are you sure you want to delete this measurement?', "You won't be able to undo this.", async () => {
      try {
        if (auth.currentUser?.uid && pumpkinId && measurementId) {
          const measurementPath = `Users/${auth.currentUser.uid}/Pumpkins/${pumpkinId}/Measurements/${measurementId}`;
          await deleteDoc(doc(db, measurementPath));
          toast.success("Measurement deleted successfully.");
          trackUserEvent(GA_ACTIONS.DELETE_MEASUREMENT, 'MeasurementsCard - Successful Delete');
        } else {
          throw new Error("Missing required parameters.");
        }
      } catch (error) {
        console.error("Error deleting measurement: ", error);
        toast.error("Failed to delete measurement. Please try again.");
        trackError(error, 'MeasurementsCard - Failed Delete', GA_CATEGORIES.USER, GA_ACTIONS.ERROR);
      }
    });
  }, [pumpkinId]);

  const columns = useMemo(() => [
    {
      accessorKey: 'timestamp',
      header: 'Date',
      cell: ({ getValue }) => isValid(getValue()) ? getValue().toLocaleDateString() : '—',
      enableHiding: false,
    },
    {
      id: 'dap',
      accessorFn: row => daysAfterPollination(row.timestamp, pollinationDate) ?? '—',
      header: () => <abbr title="Days after pollination">DAP</abbr>,
      enableHiding: false,
    },
    {
      accessorKey: 'endToEnd',
      header: 'End to End',
      enableHiding: true,
      cell: ({ row }) => {
        const value = roundToNearestHalf(row.original.endToEnd);
        const unitLabel = userPreferredUnit === 'in' ? 'in' : 'cm';
        return `${value} ${unitLabel}`;
      },
    },
    {
      accessorKey: 'sideToSide',
      header: 'Side to Side',
      enableHiding: true,
      cell: ({ row }) => {
        const value = roundToNearestHalf(row.original.sideToSide);
        const unitLabel = userPreferredUnit === 'in' ? 'in' : 'cm';
        return `${value} ${unitLabel}`;
      },
    },
    {
      accessorKey: 'circumference',
      header: 'Circumference',
      enableHiding: true,
      cell: ({ row }) => {
        const value = roundToNearestHalf(row.original.circumference);
        const unitLabel = userPreferredUnit === 'in' ? 'in' : 'cm';
        return `${value} ${unitLabel}`;
      },
    },
    {
      accessorKey: 'estimatedWeight',
      header: 'OTT Weight',
      enableHiding: false,
      cell: ({ row }) => {
        const weight = row.original.estimatedWeight;
        const unitLabel = userPreferredUnit === 'in' ? 'lbs' : 'kg';
        const displayWeight = unitLabel === 'kg' ? weight * 0.453592 : weight; // Convert to kg if necessary
        return `${Math.round(displayWeight)} ${unitLabel}`;
      },
    },
    {
      id: 'ott',
      header: 'OTT',
      enableHiding: true,
      isVisible: false, // This column is hidden by default
      cell: ({ row }) => {
        const endToEnd = parseFloat(row.original.endToEnd);
        const sideToSide = parseFloat(row.original.sideToSide);
        const circumference = parseFloat(row.original.circumference);
        const ott = endToEnd + sideToSide + circumference; // Calculate OTT
        // At this point endToEnd, sideToSide and circumference are already in
        // the user's preferred unit. Previously we attempted to convert to
        // inches again which resulted in an incorrect OTT value when inches
        // were selected. Simply sum the measurements and round.
        const value = roundToNearestHalf(ott);
        const unitLabel = userPreferredUnit ? userPreferredUnit : 'cm'; // Fallback to 'cm' if undefined
        const numericValue = Number(value); // Ensure it's a number
        if (!isNaN(numericValue)) { // Check if it's not NaN
          return `${numericValue} ${unitLabel}`;
        } else {
          console.error('Value is not a number:', value);
          return `Invalid Value ${unitLabel}`;
        }
      },
    },
    {
      id: 'gain',
      header: 'Gain',
      cell: ({ row }) => {
        const unitLabel = userPreferredUnit === 'in' ? 'lbs' : 'kg';
        const gain = unitLabel === 'kg' ? row.original.gain * 0.453592 : row.original.gain; // gain is computed in lbs
        return `${gain.toFixed(2)} ${unitLabel}`;
      },
    },
    {
      id: 'dailyGain',
      header: 'Daily Gain',
      cell: ({ row }) => {
        const unitLabel = userPreferredUnit === 'in' ? 'lbs' : 'kg';
        const dailyGain = unitLabel === 'kg' ? row.original.dailyGain * 0.453592 : row.original.dailyGain; // computed in lbs/day
        const prefix = dailyGain >= 0 ? '+' : '';
        return `${prefix}${dailyGain.toFixed(2)} ${unitLabel}`;
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      enableHiding: false,
      cell: ({ row }) => (
        <div className="flex justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="rounded-full p-1 w-6 h-6" size="icon" variant="ghost">
                <MoreHorizontalIcon className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={() => router.push(`/edit-measurement/${pumpkinId}/${row.original.id}`)}>Edit</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => deleteMeasurement(row.original.id)}>Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ], [pollinationDate, userPreferredUnit, deleteMeasurement, pumpkinId, router]);

  const table = useReactTable({
    data: processedMeasurements, // Use processed measurements here
    columns,
    getCoreRowModel: getCoreRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      columnVisibility,
    },
  });

  const exportData = async () => {
    const notice = toast.loading('Exporting...');
    try {
      const idToken = await auth.currentUser?.getIdToken();
      if (!idToken) throw new Error('Sign in required');
      const params = new URLSearchParams({ pumpkinId, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
      const response = await fetch(`https://us-central1-pumpkinpal-b60be.cloudfunctions.net/exportData?${params}`, {
        headers: { Authorization: 'Bearer ' + idToken },
      });
      if (!response.ok) throw new Error('Export failed');
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = `PumpkinPal_${pumpkin.name}_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success('Export successful!', { id: notice });
      trackUserEvent(GA_ACTIONS.EXPORT_DATA, 'MeasurementsCard - Successful Export');
    } catch {
      toast.error('Could not export measurements. Please try again.', { id: notice });
    }
  };

  const copyForSheets = async () => {
    try {
      await navigator.clipboard.writeText(sheetRows(processedMeasurements, userPreferredUnit, pollinationDate));
      toast.success('All measurements copied. Paste into cell A1 in Google Sheets.');
    } catch {
      toast.error('Could not copy. Use Export Data to download a CSV instead.');
    }
  };

  const rows = table.getRowModel().rows;
  const visibleRows = isExpanded ? rows : rows.slice(-5);

  return (
    <div className="md:col-span-2">
      <Card className="w-full min-h-[10rem]">
        <div className="flex flex-col md:flex-row justify-between items-center pb-0">
          <CardHeader className="w-full md:w-auto">
            <CardTitle>Measurements</CardTitle>
          </CardHeader>
          <div className="flex flex-wrap justify-center md:justify-end gap-2 w-full md:w-auto pb-4 md:pb-0">
            <Button variant="outline" onClick={() => router.push(`/add-measurement`)}>Add Measurement</Button>
            
            {/* Columns dropdown menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline"> 
                  Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {table.getAllColumns().filter(column => column.getCanHide()).map(column => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.getIsVisible()}
                    onCheckedChange={() => column.toggleVisibility()}
                  >
                    {column.id}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="outline" disabled={!rows.length} onClick={exportData}>Export Data</Button>
            <Button variant="outline" disabled={!rows.length} onClick={copyForSheets}>Copy for Sheets</Button>
          </div>
        </div>
        <CardContent>
          {!rows.length ? (
            <p>No measurements recorded.</p>
          ) : (
            <div className="overflow-x-auto">
              <table id={tableId} className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  {table.getHeaderGroups().map(headerGroup => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map(header => (
                        <th
                          key={header.id}
                          scope="col"
                          className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase text-center"
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(header.column.columnDef.header, header.getContext())}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {visibleRows.map(row => (
                    <tr key={row.original.id}>
                      {row.getVisibleCells().map(cell => (
                        <td
                          key={cell.id}
                          className="px-6 py-4 whitespace-nowrap text-center"
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {rows.length > 5 && (
            <div className="flex justify-center mt-4">
              <Button aria-controls={tableId} aria-expanded={isExpanded} onClick={() => setIsExpanded(value => !value)}>
                {isExpanded ? 'Show Less' : `Show all ${rows.length} measurements`}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MeasurementsCard;
