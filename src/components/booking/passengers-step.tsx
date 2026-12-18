"use client";
import * as React from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FormGrid } from "@/components/forms/field";
import { DatePicker } from "@/components/forms/date-picker";
import { passengersFormSchema, type PassengersFormValues, type PassengerForm } from "@/lib/validations/booking";
import { GENDERS } from "@/types/enums";
import { humanize, todayISO } from "@/lib/utils/format";

export const blankPassenger = (): PassengerForm => ({ firstName: "", lastName: "", email: "", phone: "", dateOfBirth: "", gender: "MALE", nationality: "" });

export function PassengersStep({ count, passengers, contactEmail, contactPhone, onBack, onSubmit }: {
  count: number; passengers: PassengerForm[]; contactEmail: string; contactPhone: string; onBack: () => void; onSubmit: (v: PassengersFormValues) => void;
}) {
  const form = useForm<PassengersFormValues>({
    resolver: zodResolver(passengersFormSchema),
    defaultValues: { passengers: Array.from({ length: count }, (_, i) => passengers[i] ?? blankPassenger()), contactEmail, contactPhone },
  });
  const { fields } = useFieldArray({ control: form.control, name: "passengers" });
  const { register, control, handleSubmit, formState: { errors } } = form;
  return (
    <form onSubmit={handleSubmit((v) => onSubmit({ ...v, contactEmail: v.contactEmail || v.passengers[0]!.email, contactPhone: v.contactPhone || v.passengers[0]!.phone }))} className="space-y-5" noValidate>
      <div><h2 className="text-lg font-bold">Passenger details</h2><p className="text-sm text-muted-foreground">Enter details exactly as they appear on the travel document.</p></div>
      {fields.map((f, i) => {
        const e = errors.passengers?.[i];
        return (
          <Card key={f.id}>
            <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2"><span className="grid size-7 place-items-center rounded-full bg-secondary text-primary"><UserRound className="size-4" /></span>Passenger {i + 1}</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <FormGrid>
                <Field label="First name" htmlFor={`p${i}f`} error={e?.firstName?.message} required><Input id={`p${i}f`} autoComplete="given-name" aria-invalid={!!e?.firstName} {...register(`passengers.${i}.firstName`)} /></Field>
                <Field label="Last name" htmlFor={`p${i}l`} error={e?.lastName?.message} required><Input id={`p${i}l`} autoComplete="family-name" aria-invalid={!!e?.lastName} {...register(`passengers.${i}.lastName`)} /></Field>
                <Field label="Email" htmlFor={`p${i}e`} error={e?.email?.message} required><Input id={`p${i}e`} type="email" aria-invalid={!!e?.email} {...register(`passengers.${i}.email`)} /></Field>
                <Field label="Phone" htmlFor={`p${i}p`} error={e?.phone?.message} hint="International format, e.g. +919876543210" required><Input id={`p${i}p`} type="tel" placeholder="+91…" aria-invalid={!!e?.phone} {...register(`passengers.${i}.phone`)} /></Field>
                <Field label="Date of birth" htmlFor={`p${i}d`} error={e?.dateOfBirth?.message} required><DatePicker id={`p${i}d`} max={todayISO()} aria-invalid={!!e?.dateOfBirth} {...register(`passengers.${i}.dateOfBirth`)} /></Field>
                <Controller control={control} name={`passengers.${i}.gender`} render={({ field }) => (
                  <Field label="Gender" htmlFor={`p${i}g`} error={e?.gender?.message} required><NativeSelect id={`p${i}g`} {...field}>{GENDERS.map((g) => <option key={g} value={g}>{humanize(g)}</option>)}</NativeSelect></Field>)} />
                <Field label="Nationality (optional)" htmlFor={`p${i}n`}><Input id={`p${i}n`} {...register(`passengers.${i}.nationality`)} /></Field>
              </FormGrid>
            </CardContent>
          </Card>
        );
      })}
      <Card><CardHeader className="pb-3"><CardTitle>Booking contact</CardTitle><p className="text-sm text-muted-foreground">Confirmations and tickets are sent here. Leave blank to use Passenger 1&apos;s details.</p></CardHeader>
        <CardContent><FormGrid>
          <Field label="Contact email" htmlFor="ce" error={errors.contactEmail?.message}><Input id="ce" type="email" {...register("contactEmail")} /></Field>
          <Field label="Contact phone" htmlFor="cp" error={errors.contactPhone?.message}><Input id="cp" type="tel" placeholder="+91…" {...register("contactPhone")} /></Field>
        </FormGrid></CardContent></Card>
      <div className="flex justify-between"><Button type="button" variant="outline" size="lg" onClick={onBack}>Back</Button><Button type="submit" size="lg">Continue to seats</Button></div>
    </form>
  );
}
