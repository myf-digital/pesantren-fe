'use client'

import { forwardRef, useMemo, useState } from 'react'

import TextField from '@mui/material/TextField'

import { format, isToday } from 'date-fns'
import { id } from 'date-fns/locale'
import { registerLocale } from 'react-datepicker'

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'

registerLocale('id', id)

export type DashboardDateParams = {
  tanggal: string
}

// `displayValue` menimpa teks tanggal di input (mis. "Hari Ini"); input read-only
// supaya periode hanya diubah lewat kalender.
const PickersComponent = forwardRef(({ displayValue, value, ...props }: any, ref) => {
  return (
    <TextField
      inputRef={ref}
      fullWidth
      size='small'
      {...props}
      value={displayValue ?? value}
      slotProps={{ htmlInput: { readOnly: true } }}
    />
  )
})

PickersComponent.displayName = 'PickersComponent'

// Periode terakhir yang dipilih, dibagi antar halaman dashboard khodimul
// supaya pilihan di executive ikut terbawa saat drill down ke level two.
let lastPeriod: Date | null = null

export function useDashboardPeriod() {
  const [period, setPeriod] = useState<Date>(() => lastPeriod ?? new Date())

  const handlePeriodChange = (date: Date | null) => {
    if (!date) return

    lastPeriod = date
    setPeriod(date)
  }

  const tanggal = format(period, 'yyyy-MM-dd')

  // Param endpoint dashboard
  const dateParams = useMemo<DashboardDateParams>(() => ({ tanggal }), [tanggal])

  // Param link ke halaman laporan (filter rentang mulai = selesai = tanggal periode)
  const reportParams = useMemo(() => ({ tanggal_mulai: tanggal, tanggal_selesai: tanggal }), [tanggal])

  // Teks periode untuk judul kartu: "Hari Ini" bila hari ini, selain itu tanggalnya (mis. "01 Des 2026")
  const periodLabel = isToday(period) ? 'Hari Ini' : format(period, 'dd MMM yyyy', { locale: id })

  return { period, handlePeriodChange, dateParams, reportParams, periodLabel }
}

type Props = {
  period: Date
  onChange: (date: Date | null) => void
}

export default function DashboardPeriod({ period, onChange }: Props) {
  return (
    <AppReactDatepicker
      locale='id'
      selected={period}
      onChange={onChange}
      maxDate={new Date()}
      todayButton='Hari Ini'
      placeholderText='Pilih Periode'
      dateFormat='dd MMMM yyyy'
      customInput={<PickersComponent label='Periode' displayValue={isToday(period) ? 'Hari Ini' : undefined} />}
    />
  )
}
