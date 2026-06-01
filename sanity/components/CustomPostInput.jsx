'use client'

import React, { useEffect, useRef } from 'react'
import { useFormValue, set, PatchEvent } from 'sanity'

export function CustomPostInput(props) {
  const { onChange } = props

  // Reactively watch root fields
  const rawPostJson = useFormValue(['rawPostJson'])
  const title = useFormValue(['title'])
  const slug = useFormValue(['slug'])
  const status = useFormValue(['status'])
  const updateAvailable = useFormValue(['tracking', 'updateAvailable'])
  const department = useFormValue(['department'])
  const states = useFormValue(['states'])
  const qualifications = useFormValue(['qualifications'])

  // Ref to prevent redundant parsing and loop protection
  const lastProcessedRef = useRef(null)

  const areArraysEqual = (arr1, arr2) => {
    if (!Array.isArray(arr1) || !Array.isArray(arr2)) return false
    if (arr1.length !== arr2.length) return false
    const sorted1 = [...arr1].sort()
    const sorted2 = [...arr2].sort()
    return sorted1.every((val, idx) => val === sorted2[idx])
  }

  useEffect(() => {
    if (!rawPostJson || !rawPostJson.trim()) {
      return
    }

    if (rawPostJson === lastProcessedRef.current) {
      return
    }

    try {
      const parsed = JSON.parse(rawPostJson.trim())
      const patches = []

      // 1. Auto-fill Title
      if (parsed.postName && parsed.postName !== title) {
        patches.push(set(parsed.postName, ['title']))
      }

      // 2. Auto-fill Slug
      let slugVal = ''
      if (parsed.seo && parsed.seo.slug) {
        slugVal = parsed.seo.slug.replace(/^\/+/, '').replace(/\/+$/, '').trim().toLowerCase()
      } else if (parsed.postName) {
        slugVal = parsed.postName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')
      }

      if (slugVal && (!slug || slug.current !== slugVal)) {
        patches.push(set({ _type: 'slug', current: slugVal }, ['slug']))
      }

      // 3. Auto-patch status only if it's marked as pending/coming_soon/update_later
      // Note: Pasting new JSON block should NOT automatically set status back to published if currently pending (Rule 5).
      if (parsed.status) {
        let targetStatus = 'published'
        if (parsed.status === 'pending' || parsed.status === 'coming_soon' || parsed.status === 'update_later') {
          targetStatus = 'pending'
        }
        
        // If the JSON explicitly wants pending and it's not already pending, set it
        if (targetStatus === 'pending' && status !== 'pending') {
          patches.push(set('pending', ['status']))
        }
      }

      // 4. Reset updateAvailable since editor is pasting a new JSON update
      if (updateAvailable === true) {
        patches.push(set(false, ['tracking', 'updateAvailable']))
      }

      // 5. Auto-patch Department
      if (parsed.department && parsed.department !== department) {
        patches.push(set(parsed.department, ['department']))
      }

      // 6. Auto-patch States
      const statesVal = parsed.toolkit?.states || parsed.states || []
      if (Array.isArray(statesVal) && statesVal.length > 0 && !areArraysEqual(statesVal, states || [])) {
        patches.push(set(statesVal, ['states']))
      }

      // 7. Auto-patch Qualifications
      const qualsVal = parsed.toolkit?.qualifications || parsed.qualifications || []
      if (Array.isArray(qualsVal) && qualsVal.length > 0 && !areArraysEqual(qualsVal, qualifications || [])) {
        patches.push(set(qualsVal, ['qualifications']))
      }

      if (patches.length > 0) {
        // Record as processed to avoid double patching
        lastProcessedRef.current = rawPostJson
        onChange(PatchEvent.from(patches))
      }
    } catch (e) {
      // Silent catch for incomplete/invalid JSON during typing/pasting
    }
  }, [rawPostJson, title, slug, status, updateAvailable, department, states, qualifications, onChange])

  return props.renderDefault(props)
}
