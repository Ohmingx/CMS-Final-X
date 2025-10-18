import { useEffect, useState } from 'react'
import api from '../../api/client'

export default function ViewFeedback() {
	const [items, setItems] = useState([])
	useEffect(() => { api.get('/feedback').then(({data}) => setItems(data.feedback)) }, [])
	return (
		<div className="space-y-3">
			{items.map((f) => (
				<div key={f._id} className="bg-white p-4 rounded shadow">
					<p className="text-sm">{f.feedbackText}</p>
					<p className="text-xs text-gray-500">Rating: {f.rating || 'N/A'} by {f.studentId?.username}</p>
				</div>
			))}
			{items.length === 0 && <p>No feedback yet.</p>}
		</div>
	)
}
