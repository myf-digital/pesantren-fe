'use client'

import { useEffect, useMemo, useState } from 'react'

import Link from 'next/link'

import { useSession } from 'next-auth/react'

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Typography
} from '@mui/material'

import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek
} from 'date-fns'
import { id as localeId } from 'date-fns/locale'

import { useAppDispatch } from '@/redux-store/hook'
import { useCan } from '@/hooks/useCan'
import { fetchKebersihanPetugasDetail } from '../../../kebersihan-inspeksi/slice/index'

// Ditentukan backend dengan aturan yang sama seperti tabel & export
type StatusSlot = 'INSPEKSI' | 'TIDAK_INSPEKSI' | 'TERJADWAL'

type DetailRow = {
  tanggal: string
  kode_slot: string
  jam_mulai: string | null
  jam_selesai: string | null
  status_slot: StatusSlot
  id_inspeksi: string | null
  waktu: string | null
  status_kondisi: 'BERSIH' | 'KOTOR' | 'RUSAK' | null
  catatan_umum: string | null
  nama_lokasi: string | null
  jumlah_temuan: number
}

type Slot = {
  kode_slot: string
  jam_mulai: string | null
  jam_selesai: string | null
  status: StatusSlot
  inspeksi: DetailRow[]
}

type DaySummary = {
  slots: Slot[]
  total: number
  done: number
  missed: number
  temuan: number
}

type Props = {
  open: boolean
  onClose: () => void
  petugas: any | null
  tanggalAwal: Date | null
  tanggalAkhir: Date | null
}

const WEEK_DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

const kondisiColor: Record<string, 'success' | 'warning' | 'error'> = {
  BERSIH: 'success',
  KOTOR: 'warning',
  RUSAK: 'error'
}

const jam = (value?: string | null) => (value ? String(value).slice(0, 5) : '')

// Slot hari ini yang sedang berjalan. Form inspeksi selalu mencatat tanggal & jam saat ini,
// jadi slot yang belum mulai, sudah lewat, atau di tanggal lain tidak bisa diinspeksi.
const isSlotBerjalan = (tanggal: string, slot: Pick<Slot, 'jam_mulai' | 'jam_selesai'>, now: Date) => {
  const mulai = jam(slot.jam_mulai)
  const selesai = jam(slot.jam_selesai)

  if (!mulai || !selesai || tanggal !== format(now, 'yyyy-MM-dd')) return false

  const jamNow = format(now, 'HH:mm')

  // Slot melewati tengah malam (mis. 22:00 - 02:00) berjalan sampai akhir hari ini
  return jamNow >= mulai && (selesai <= mulai || jamNow < selesai)
}

const slotStatusChip = {
  INSPEKSI: { color: 'success', label: 'Inspeksi' },
  TIDAK_INSPEKSI: { color: 'error', label: 'Tidak Inspeksi' },
  TERJADWAL: { color: 'secondary', label: 'Terjadwal' }
} as const

// Warna sel kalender berdasarkan capaian inspeksi pada hari itu.
// Hari yang belum lengkap tetap "Terjadwal" sampai semua slotnya lewat.
const dayStatus = (day: DaySummary | undefined) => {
  if (!day || day.total === 0) return null
  if (day.done === day.total) return { color: 'success', label: 'Lengkap' } as const
  if (day.done + day.missed < day.total) return { color: 'secondary', label: 'Terjadwal' } as const
  if (day.done > 0) return { color: 'warning', label: 'Sebagian' } as const

  return { color: 'error', label: 'Tidak Inspeksi' } as const
}

export default function DetailPetugasKalenderDialog({ open, onClose, petugas, tanggalAwal, tanggalAkhir }: Props) {
  const dispatch = useAppDispatch()
  const { data: session } = useSession()
  const canInspeksi = useCan('create', '/app/kebersihan-inspeksi/list')

  const [rows, setRows] = useState<DetailRow[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [month, setMonth] = useState<Date>(() => startOfMonth(tanggalAkhir || new Date()))
  const [selected, setSelected] = useState<string | null>(null)

  const rangeStart = startOfDay(tanggalAwal || startOfMonth(new Date()))
  const rangeEnd = startOfDay(tanggalAkhir || new Date())
  const now = new Date()

  const tanggalAwalStr = format(rangeStart, 'yyyy-MM-dd')
  const tanggalAkhirStr = format(rangeEnd, 'yyyy-MM-dd')
  const idPetugas = petugas?.id_petugas

  // Tombol inspeksi hanya untuk kalender milik user yang login
  const idPegawaiLogin = session?.userdata?.pegawai?.id_pegawai
  const isMilikUser = Boolean(idPegawaiLogin) && String(idPegawaiLogin) === String(idPetugas)

  useEffect(() => {
    if (!open || !idPetugas) return

    setRows([])
    setMonth(startOfMonth(rangeEnd))
    setSelected(null)
    setError(false)
    setLoading(true)

    const request = dispatch(
      fetchKebersihanPetugasDetail({
        id_petugas: idPetugas,
        tanggal_awal: tanggalAwalStr,
        tanggal_akhir: tanggalAkhirStr
      })
    )

    request
      .unwrap()
      .then(result => {
        const data: DetailRow[] = result?.data || []
        const waktu = new Date()

        setRows(data)
        setLoading(false)

        // Langsung buka rincian hari ini bila ada slot user yang sedang berjalan
        if (isMilikUser && canInspeksi && data.some(row => isSlotBerjalan(row.tanggal, row, waktu))) {
          setSelected(format(waktu, 'yyyy-MM-dd'))
        }
      })
      .catch(err => {
        // Request dibatalkan saat modal ditutup / unmount: abaikan
        if (err?.name === 'AbortError') return

        setRows([])
        setError(true)
        setLoading(false)
      })

    return () => request.abort()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, idPetugas, tanggalAwalStr, tanggalAkhirStr, dispatch])

  // Kelompokkan baris API per tanggal → per slot
  const days = useMemo(() => {
    const map: Record<string, DaySummary> = {}

    rows.forEach(row => {
      const day = (map[row.tanggal] ??= { slots: [], total: 0, done: 0, missed: 0, temuan: 0 })
      let slot = day.slots.find(s => s.kode_slot === row.kode_slot)

      if (!slot) {
        slot = {
          kode_slot: row.kode_slot,
          jam_mulai: row.jam_mulai,
          jam_selesai: row.jam_selesai,
          status: row.status_slot,
          inspeksi: []
        }
        day.slots.push(slot)
      }

      if (row.id_inspeksi) {
        slot.inspeksi.push(row)
        day.temuan += Number(row.jumlah_temuan) || 0
      }
    })

    Object.values(map).forEach(day => {
      day.total = day.slots.length
      day.done = day.slots.filter(s => s.status === 'INSPEKSI').length
      day.missed = day.slots.filter(s => s.status === 'TIDAK_INSPEKSI').length
    })

    return map
  }, [rows])

  // Ringkasan dijumlahkan dari data kalender, jadi selalu sama dengan isi selnya
  const summary = useMemo(
    () =>
      Object.values(days).reduce(
        (acc, day) => ({
          jadwal: acc.jadwal + day.total,
          inspeksi: acc.inspeksi + day.done,
          tidakInspeksi: acc.tidakInspeksi + day.missed,
          temuan: acc.temuan + day.temuan
        }),
        { jadwal: 0, inspeksi: 0, tidakInspeksi: 0, temuan: 0 }
      ),
    [days]
  )

  const angka = (value: number) => (loading || error ? '-' : value)

  const calendarDays = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 })
    const result: Date[] = []

    for (let d = start; !isAfter(d, end); d = addDays(d, 1)) result.push(d)

    return result
  }, [month])

  const canPrev = isAfter(startOfMonth(month), startOfMonth(rangeStart))
  const canNext = isBefore(startOfMonth(month), startOfMonth(rangeEnd))
  const selectedDay = selected ? days[selected] : undefined

  if (!petugas) return null

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth scroll='paper'>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Box>
          <Typography variant='h6' sx={{ fontWeight: 700 }}>
            Kalender Inspeksi Kebersihan
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {petugas.nama_lengkap} · {format(rangeStart, 'dd MMM yyyy', { locale: localeId })} –{' '}
            {format(rangeEnd, 'dd MMM yyyy', { locale: localeId })}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size='small'>
          <i className='tabler-x' />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 3 }}>
          <Chip
            variant='tonal'
            color='primary'
            label={`Jadwal: ${angka(summary.jadwal)}`}
            icon={<i className='tabler-calendar' />}
          />
          <Chip
            variant='tonal'
            color='success'
            label={`Inspeksi: ${angka(summary.inspeksi)}`}
            icon={<i className='tabler-circle-check' />}
          />
          <Chip
            variant='tonal'
            color='error'
            label={`Tidak Inspeksi: ${angka(summary.tidakInspeksi)}`}
            icon={<i className='tabler-circle-x' />}
          />
          <Chip
            variant='tonal'
            color='warning'
            label={`Temuan: ${angka(summary.temuan)}`}
            icon={<i className='tabler-alert-triangle' />}
          />
        </Box>

        {/* Navigasi bulan */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <IconButton size='small' disabled={!canPrev} onClick={() => setMonth(m => addMonths(m, -1))}>
            <i className='tabler-chevron-left' />
          </IconButton>
          <Typography sx={{ fontWeight: 700, textTransform: 'capitalize' }}>
            {format(month, 'MMMM yyyy', { locale: localeId })}
          </Typography>
          <IconButton size='small' disabled={!canNext} onClick={() => setMonth(m => addMonths(m, 1))}>
            <i className='tabler-chevron-right' />
          </IconButton>
        </Box>

        {error ? (
          <Alert severity='error'>Data kalender petugas gagal dimuat.</Alert>
        ) : (
          <Box sx={{ position: 'relative' }}>
            {loading && (
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  zIndex: 1,
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: 'rgba(255,255,255,0.6)'
                }}
              >
                <CircularProgress size={28} />
              </Box>
            )}

            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1 }}>
              {WEEK_DAYS.map(d => (
                <Typography
                  key={d}
                  variant='caption'
                  sx={{ textAlign: 'center', fontWeight: 700, color: 'text.secondary', pb: 0.5 }}
                >
                  {d}
                </Typography>
              ))}

              {calendarDays.map(date => {
                const key = format(date, 'yyyy-MM-dd')
                const inMonth = isSameMonth(date, month)
                const inRange = !isBefore(date, rangeStart) && !isAfter(date, rangeEnd)
                const day = inRange ? days[key] : undefined
                const status = dayStatus(day)
                const clickable = Boolean(day && day.total > 0)
                const isSelected = selected === key

                return (
                  <Box
                    key={key}
                    onClick={() => clickable && setSelected(key)}
                    sx={{
                      minHeight: { xs: 56, sm: 72 },
                      p: 1,
                      borderRadius: 1,
                      border: '1px solid',
                      borderColor: isSelected ? 'primary.main' : 'divider',
                      outline: isSelected ? '1px solid' : 'none',
                      outlineColor: 'primary.main',
                      bgcolor: status
                        ? `var(--mui-palette-${status.color}-lighterOpacity, rgba(0,0,0,0.04))`
                        : 'transparent',
                      opacity: !inMonth ? 0.25 : inRange ? 1 : 0.45,
                      cursor: clickable ? 'pointer' : 'default',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'border-color .15s',
                      '&:hover': clickable ? { borderColor: 'primary.main' } : undefined
                    }}
                  >
                    <Typography variant='body2' sx={{ fontWeight: isSameDayKey(date, now) ? 800 : 500, lineHeight: 1 }}>
                      {format(date, 'd')}
                    </Typography>

                    {status && day && (
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 0.5 }}>
                        <Typography
                          variant='caption'
                          sx={{ fontWeight: 700, color: `${status.color}.main`, lineHeight: 1.1 }}
                        >
                          {day.done}/{day.total}
                        </Typography>
                        {day.missed > 0 && (
                          <Box
                            component='span'
                            title={`${day.missed} slot tidak diinspeksi`}
                            sx={{ display: 'flex', alignItems: 'center', color: 'error.main', fontSize: 12 }}
                          >
                            <i className='tabler-circle-x' style={{ fontSize: 13 }} />
                            {day.missed}
                          </Box>
                        )}
                        {day.temuan > 0 && (
                          <Box
                            component='span'
                            title={`${day.temuan} temuan`}
                            sx={{ display: 'flex', alignItems: 'center', color: 'warning.main', fontSize: 12 }}
                          >
                            <i className='tabler-alert-triangle' style={{ fontSize: 13 }} />
                            {day.temuan}
                          </Box>
                        )}
                      </Box>
                    )}
                  </Box>
                )
              })}
            </Box>

            {/* Legenda */}
            <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mt: 2 }}>
              {[
                ['success', 'Lengkap'],
                ['warning', 'Sebagian'],
                ['error', 'Tidak Inspeksi'],
                ['secondary', 'Terjadwal']
              ].map(([color, label]) => (
                <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: 0.5,
                      bgcolor: `${color}.main`
                    }}
                  />
                  <Typography variant='caption'>{label}</Typography>
                </Box>
              ))}
              <Typography variant='caption' color='text.secondary'>
                Angka di sel = slot diinspeksi / slot terjadwal, angka merah = slot tidak diinspeksi
              </Typography>
            </Box>
          </Box>
        )}

        {/* Rincian tanggal terpilih */}
        <Divider sx={{ my: 3 }} />
        {!selectedDay ? (
          <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center' }}>
            Klik tanggal yang memiliki jadwal untuk melihat rincian slot.
          </Typography>
        ) : (
          <Box>
            <Typography sx={{ fontWeight: 700, mb: 2, textTransform: 'capitalize' }}>
              {format(new Date(`${selected}T00:00:00`), 'EEEE, dd MMMM yyyy', { locale: localeId })}
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {selectedDay.slots.map(slot => {
                const statusSlot = slotStatusChip[slot.status]
                const bisaInspeksi = isMilikUser && canInspeksi && isSlotBerjalan(selected!, slot, now)

                return (
                  <Box key={slot.kode_slot} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, p: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                      <Box>
                        <Typography variant='body2' sx={{ fontWeight: 700 }}>
                          Slot {slot.kode_slot}
                        </Typography>
                        {slot.jam_mulai && (
                          <Typography variant='caption' color='text.secondary'>
                            {jam(slot.jam_mulai)} – {jam(slot.jam_selesai)}
                          </Typography>
                        )}
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Chip size='small' variant='tonal' color={statusSlot?.color} label={statusSlot?.label} />
                        {bisaInspeksi && (
                          <Button
                            component={Link}
                            href='/app/kebersihan-inspeksi/form'
                            size='small'
                            variant='contained'
                            startIcon={<i className='tabler-clipboard-check' />}
                          >
                            Inspeksi
                          </Button>
                        )}
                      </Box>
                    </Box>

                    {slot.inspeksi.map(item => (
                      <Box
                        key={item.id_inspeksi}
                        sx={{
                          mt: 1.5,
                          pt: 1.5,
                          borderTop: '1px dashed',
                          borderColor: 'divider',
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          gap: 1.5
                        }}
                      >
                        <Typography variant='body2' sx={{ fontWeight: 600 }}>
                          <i className='tabler-map-pin' style={{ fontSize: 14, verticalAlign: 'middle' }} />{' '}
                          {item.nama_lokasi || '-'}
                        </Typography>
                        {item.waktu && (
                          <Typography variant='caption' color='text.secondary'>
                            {jam(item.waktu)}
                          </Typography>
                        )}
                        {item.status_kondisi && (
                          <Chip
                            size='small'
                            variant='outlined'
                            color={kondisiColor[item.status_kondisi] || 'default'}
                            label={item.status_kondisi}
                          />
                        )}
                        {Number(item.jumlah_temuan) > 0 && (
                          <Chip size='small' variant='tonal' color='warning' label={`${item.jumlah_temuan} temuan`} />
                        )}
                        {item.catatan_umum && item.catatan_umum !== '-' && (
                          <Typography variant='caption' color='text.secondary' sx={{ width: '100%' }}>
                            Catatan: {item.catatan_umum}
                          </Typography>
                        )}
                      </Box>
                    ))}
                  </Box>
                )
              })}
            </Box>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} variant='contained' color='primary'>
          Tutup
        </Button>
      </DialogActions>
    </Dialog>
  )
}

const isSameDayKey = (a: Date, b: Date) => format(a, 'yyyy-MM-dd') === format(b, 'yyyy-MM-dd')
