import { useEffect, useState } from 'react'
import {
  collection,
  addDoc,
  onSnapshot,
  orderBy,
  query,
  deleteDoc,
  doc,
  updateDoc,
} from 'firebase/firestore'

import { db } from '../firebase'

export default function App() {
  const [members, setMembers] = useState([])

  const [form, setForm] = useState({
    name: '',
    department: '',
    status: '재실',
    destination: '',
    returnTime: '',
  })

  useEffect(() => {
    const q = query(
      collection(db, 'outingStatus'),
      orderBy('updatedAt', 'desc')
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))

      setMembers(data)
    })

    return () => unsubscribe()
  }, [])

  const addMember = async () => {
    if (!form.name) return

    await addDoc(collection(db, 'outingStatus'), {
      ...form,
      updatedAt: new Date().toISOString(),
    })

    setForm({
      name: '',
      department: '',
      status: '재실',
      destination: '',
      returnTime: '',
    })
  }

  const removeMember = async (id) => {
    await deleteDoc(doc(db, 'outingStatus', id))
  }

  const changeStatus = async (id, status) => {
    await updateDoc(doc(db, 'outingStatus', id), {
      status,
      updatedAt: new Date().toISOString(),
    })
  }

  return (
    <div className="min-h-screen p-6 bg-slate-100">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-3xl shadow-lg p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src="/seoyon-ehwa-logo.png"
              className="w-16 h-16 object-contain"
            />

            <div>
              <h1 className="text-3xl font-bold">
                서연이화 외근 현황판
              </h1>

              <p className="text-slate-500 mt-1">
                Firebase 기반 실시간 공유 시스템
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-3xl shadow-lg p-6 space-y-4">
            <h2 className="text-xl font-bold">팀원 등록</h2>

            <input
              className="w-full border rounded-2xl px-4 py-3"
              placeholder="이름"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />

            <input
              className="w-full border rounded-2xl px-4 py-3"
              placeholder="부서"
              value={form.department}
              onChange={(e) =>
                setForm({ ...form, department: e.target.value })
              }
            />

            <select
              className="w-full border rounded-2xl px-4 py-3"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value })
              }
            >
              <option>재실</option>
              <option>외근</option>
              <option>회의</option>
              <option>휴가</option>
            </select>

            <input
              className="w-full border rounded-2xl px-4 py-3"
              placeholder="외근 장소"
              value={form.destination}
              onChange={(e) =>
                setForm({ ...form, destination: e.target.value })
              }
            />

            <input
              type="time"
              className="w-full border rounded-2xl px-4 py-3"
              value={form.returnTime}
              onChange={(e) =>
                setForm({ ...form, returnTime: e.target.value })
              }
            />

            <button
              onClick={addMember}
              className="w-full bg-blue-600 text-white py-3 rounded-2xl font-bold"
            >
              등록
            </button>
          </div>

          <div className="lg:col-span-2 bg-white rounded-3xl shadow-lg p-6">
            <h2 className="text-xl font-bold mb-6">외근 현황</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="bg-slate-50 border rounded-3xl p-5"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold">
                        {member.name}
                      </h3>

                      <p className="text-slate-500 text-sm">
                        {member.department}
                      </p>
                    </div>

                    <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm">
                      {member.status}
                    </span>
                  </div>

                  <div className="mt-4 text-sm space-y-2">
                    <p>
                      장소: {member.destination || '-'}
                    </p>

                    <p>
                      복귀 예정: {member.returnTime || '-'}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {['재실', '외근', '회의', '휴가'].map((status) => (
                      <button
                        key={status}
                        onClick={() =>
                          changeStatus(member.id, status)
                        }
                        className="px-3 py-2 border rounded-xl text-sm bg-white"
                      >
                        {status}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => removeMember(member.id)}
                    className="mt-4 text-red-500 text-sm"
                  >
                    삭제
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
