'use client'
// app/pumpkin/[id]/page.js AKA the pumpkin detail page
import React, { useState, useEffect, Suspense, lazy, useContext } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { isValid, parseISO } from 'date-fns';
import { db } from '../../../firebase';
import { collection, doc, getDoc, orderBy, onSnapshot, query } from 'firebase/firestore';
import MeasurementsCard from './MeasurementsCard';
import GraphCard from './GraphCard';
import Spinner from '../../../components/ui/Spinner';
import { UserContext } from '../../../contexts/UserContext'; // Adjust the path as necessary
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

const LazyImageCard = lazy(() => import('./ImageCard'));

function formatDate(value) {
    const date = value && parseISO(value);
    return isValid(date)
        ? date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
        : 'Not Set';
}

function PumpkinDetail() {
    const { user, loading } = useContext(UserContext);
    const { id } = useParams();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) router.replace('/login');
    }, [loading, user, router]);

    if (!user) return <Spinner />;
    return <PumpkinRecord key={`${user.uid}:${id}`} uid={user.uid} id={id} />;
}

function PumpkinRecord({ uid, id }) {
    const router = useRouter();
    const [userPreferredUnit, setUserPreferredUnit] = useState('cm');
    const [pumpkin, setPumpkin] = useState(null);
    const [measurements, setMeasurements] = useState(null);
    const [error, setError] = useState('');
    const [fullscreenComponent, setFullscreenComponent] = useState(null);

    useEffect(() => {
        let active = true;
        let unsubscribe;
        const path = ['Users', uid, 'Pumpkins', id];
        async function load() {
            try {
                const [profile, record] = await Promise.all([
                    getDoc(doc(db, 'Users', uid)),
                    getDoc(doc(db, ...path)),
                ]);
                if (!active) return;
                if (!record.exists()) {
                    setError('This pumpkin could not be found.');
                    return;
                }
                setUserPreferredUnit(profile.data()?.preferredUnit === 'in' ? 'in' : 'cm');
                setPumpkin(record.data());

                const history = query(collection(db, ...path, 'Measurements'), orderBy('timestamp'));
                unsubscribe = onSnapshot(history, snapshot => {
                    if (!active) return;
                    setMeasurements(snapshot.docs.map(entry => {
                        const data = entry.data();
                        return { ...data, id: entry.id, timestamp: data.timestamp?.toDate() ?? null };
                    }));
                }, () => {
                    if (active) setError('Could not load the measurements. Please try again.');
                });
            } catch {
                if (active) setError('Could not load this pumpkin. Please try again.');
            }
        }

        load();
        return () => {
            active = false;
            unsubscribe?.();
        };
    }, [uid, id]);

    if (error) return <p role="alert" className="p-4">{error}</p>;
    if (!pumpkin || !measurements) return <Spinner />;

    return (
        <div className="container mx-auto px-4 pt-10 flex flex-col">
            <div className="mb-2 text-sm text-left">
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage>Pumpkin Details</BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
            </div>
            <h2 className="text-2xl font-bold mb-4 text-center">{pumpkin?.name} Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow">

                {/* Card 1: Basic Info */}
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Basic Info</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2 text-left">
                            <p><strong>Name:</strong> {pumpkin?.name}</p>
                            <p><strong>Description:</strong> {pumpkin?.description}</p>
                            <p><strong>Seed:</strong> {pumpkin?.maternalLineage || 'Not Set'}</p>
                            <p><strong>Cross:</strong> {pumpkin?.paternalLineage || 'Not Set'}</p>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button variant="outline" onClick={() => router.push(`/edit-pumpkin/${id}`)}>
                            Edit Info
                        </Button>
                    </CardFooter>
                </Card>

                {/* Card 2: Key Dates */}
                <Card className="w-full">
                    <CardHeader>
                        <CardTitle>Key Dates</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2 text-left">
                            <p><strong>Seed Started:</strong> {formatDate(pumpkin.seedStarted)}</p>
                            <p><strong>Transplant Out:</strong> {formatDate(pumpkin.transplantOut)}</p>
                            <p><strong>Pollinated:</strong> {formatDate(pumpkin.pollinated)}</p>
                            <p><strong>Weigh-off:</strong> {formatDate(pumpkin.weighOff)}</p>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button variant="outline" onClick={() => router.push(`/edit-pumpkin/${id}`)}>
                            Edit Dates
                        </Button>
                    </CardFooter>
                </Card>

                {/* Card 3: Measurements */}
                <div className="md:col-span-2">
                    <MeasurementsCard measurements={measurements} pumpkinId={id} pumpkin={pumpkin} pollinationDate={pumpkin?.pollinated} userPreferredUnit={userPreferredUnit} />
                </div>

                {/* Card 4: Graph */}
                <GraphCard
                    measurements={measurements}
                    pumpkinName={pumpkin.name}
                    setFullscreen={setFullscreenComponent}
                    isFullscreen={fullscreenComponent === 'graph'}
                />

                {/* Card 5: Image Upload */}
                <Suspense fallback={<div>Loading...</div>}>
                    <LazyImageCard pumpkinId={id} pumpkinName={pumpkin?.name} />
                </Suspense>
            </div>
        </div>
    );
}

export default PumpkinDetail;
