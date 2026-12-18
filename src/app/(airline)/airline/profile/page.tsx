"use client";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FormGrid, SectionTitle } from "@/components/forms/field";
import { CityPicker } from "@/components/forms/city-picker";
import { PageHeader } from "@/components/common/page-header";
import { ErrorState, Notice } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AirlineLogo } from "@/components/flights/airline-logo";
import { airlineSchema, type AirlineForm } from "@/lib/validations/airline";
import { useAirlineMutations, useMyAirline } from "@/lib/hooks/use-airline";
import { env } from "@/config/env";
import { normalizeError } from "@/lib/api/errors";
import { compact } from "@/lib/utils/misc";
import type { AirlineRequest, AirlineResponse } from "@/types/api";

const empty: AirlineForm = { name: "", iataCode: "", icaoCode: "", alias: "", alliance: "", logoUrl: "", website: "", headquartersCityId: "", supportEmail: "", supportPhone: "", supportHours: "" };
const toForm = (a: AirlineResponse): AirlineForm => ({
  name: a.name, iataCode: a.iataCode, icaoCode: a.icaoCode, alias: a.alias ?? "", alliance: a.alliance ?? "", logoUrl: a.logoUrl ?? "", website: a.website ?? "",
  headquartersCityId: "", supportEmail: a.support?.email ?? "", supportPhone: a.support?.phone ?? "", supportHours: a.support?.hours ?? "",
});

export default function AirlineProfilePage() {
  const q = useMyAirline();
  const { create, update } = useAirlineMutations();
  const existing = q.data;
  const missing = q.isError && [500, 404].includes(normalizeError(q.error).status);
  const form = useForm<AirlineForm>({ resolver: zodResolver(airlineSchema), defaultValues: empty });
  const { register, control, handleSubmit, reset, watch, formState: { errors } } = form;
  React.useEffect(() => { if (existing) reset(toForm(existing)); }, [existing, reset]);

  const onSubmit = handleSubmit((v) => {
    const parsed = airlineSchema.parse(v);
    const body = compact({
      iataCode: parsed.iataCode, icaoCode: parsed.icaoCode, name: parsed.name, alias: parsed.alias, alliance: parsed.alliance, logoUrl: parsed.logoUrl, website: parsed.website,
      headqueartersCityId: parsed.headquartersCityId ? Number(parsed.headquartersCityId) : undefined,
      supportEmail: parsed.supportEmail, supportPhone: parsed.supportPhone, supportHours: parsed.supportHours,
      // Owners must resend the CURRENT status on update (the backend copies whatever it receives); new airlines start per config.
      status: existing ? existing.status : env.airlineInitialStatus,
    }) as AirlineRequest;
    (existing ? update : create).mutate(body);
  });
  const busy = create.isPending || update.isPending;
  const logo = watch("logoUrl");

  if (q.isLoading) return <Skeleton className="h-96 rounded-xl" />;
  if (q.isError && !missing) return <ErrorState error={q.error} onRetry={() => q.refetch()} />;

  return (
    <>
      <PageHeader eyebrow="Airline" title={existing ? "Airline profile" : "Create your airline"} description={existing ? "Brand and contact details shown to travellers." : "Tell us about your airline. An administrator approves new airlines before they go live."}
        actions={existing && <StatusBadge status={existing.status} />} />
      {!existing && <Notice tone="info" className="mb-5" title="Next steps">After creating the profile you can add aircraft, cabin classes and flights.{env.airlineInitialStatus === "INACTIVE" && " Your airline starts as inactive until approved by an administrator."}</Notice>}
      <form onSubmit={onSubmit} noValidate>
        <Card><CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="size-4" /> Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4"><AirlineLogo name={watch("name")} src={logo} className="size-16 text-lg" /><p className="text-xs text-muted-foreground">Logo preview — paste an image URL below.</p></div>
            <FormGrid>
              <Field label="Airline name" htmlFor="name" error={errors.name?.message} required><Input id="name" aria-invalid={!!errors.name} {...register("name")} /></Field>
              <Field label="Alias" htmlFor="alias" error={errors.alias?.message}><Input id="alias" {...register("alias")} /></Field>
              <Field label="IATA code" htmlFor="iata" error={errors.iataCode?.message} hint="2 letters, e.g. AI" required><Input id="iata" maxLength={2} className="uppercase" aria-invalid={!!errors.iataCode} {...register("iataCode")} /></Field>
              <Field label="ICAO code" htmlFor="icao" error={errors.icaoCode?.message} hint="3 letters, e.g. AIC" required><Input id="icao" maxLength={3} className="uppercase" aria-invalid={!!errors.icaoCode} {...register("icaoCode")} /></Field>
              <Field label="Alliance" htmlFor="alliance"><Input id="alliance" {...register("alliance")} /></Field>
              <Field label="Website" htmlFor="website" error={errors.website?.message}><Input id="website" placeholder="https://" {...register("website")} /></Field>
              <Field label="Logo URL" htmlFor="logo" error={errors.logoUrl?.message} className="sm:col-span-2"><Input id="logo" placeholder="https://…/logo.png" {...register("logoUrl")} /></Field>
              <Controller control={control} name="headquartersCityId" render={({ field }) => (
                <Field label="Headquarters city" htmlFor="hq" className="sm:col-span-2" hint={existing ? "The API doesn't return the saved headquarters city — re-select it when saving, otherwise it will be cleared." : undefined}>
                  <CityPicker id="hq" value={field.value} onChange={field.onChange} /></Field>)} />
            </FormGrid>
            <SectionTitle>Customer support</SectionTitle>
            <FormGrid>
              <Field label="Support email" htmlFor="se" error={errors.supportEmail?.message}><Input id="se" type="email" {...register("supportEmail")} /></Field>
              <Field label="Support phone" htmlFor="sp" error={errors.supportPhone?.message}><Input id="sp" type="tel" {...register("supportPhone")} /></Field>
              <Field label="Support hours" htmlFor="sh" className="sm:col-span-2"><Input id="sh" placeholder="24/7 or Mon–Fri 9–6" {...register("supportHours")} /></Field>
            </FormGrid>
            <div className="flex justify-end pt-2"><Button type="submit" size="lg" loading={busy}>{existing ? "Save changes" : "Create airline"}</Button></div>
          </CardContent></Card>
      </form>
    </>
  );
}
