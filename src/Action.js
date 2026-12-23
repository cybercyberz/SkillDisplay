import React from "react"
import "./css/Action.css"

const gcdOverrides = new Set([
	15997, //standard step
	15998, //technical step
	15999,
	16000,
	16001,
	16002, //step actions
	16003, //standard finish
	16004, //technical finish
	16191, //single standard finish
	16192, //double standard finish (WHY IS IT LIKE THIS)
	16193, //single technical finish
	16194, //double technical finish
	16195, //triple technical finish
	16196, //quadruple technical finish
	7418, //flamethrower
	16484, //kaeshi higanbana
	16485, //kaeshi goken
	16486, //kaeshi setsugekka
	2259, //ten
	18805, 
	2261, //chi
	18806,
	2263, //jin
	18807,
	2265, //fuma shurikan
	18873,
	18874,
	18875,
	2267, //raiton
	18877,
	2266, //katon
	18876,
	2268, //hyoton
	18878,
	16492, //hyosho ranryu
	16471, //goka meykakku
	16491, //goka meykakku (16471 is the PvP version, 16491 is the PvE version)
	2270, //doton
	18880,
	2269, //huton
	18879,
	2271, //suiton
	18881,
	2272, //rabbit medium
])

const ogcdOverrides = new Set([
	3559, //bard WM
	116, //bard AP
	114 //bard MB
])

const actionMap = new Map()

const ICON_BASE = "https://v2.xivapi.com/api/asset?format=png&path="

export default function Action({ actionId, additionalClasses }) {
	const [apiData, setApiData] = React.useState()

	React.useEffect(() => {
		const mapData = actionMap.get(actionId)
		if (mapData != null) {
			setApiData(mapData)
			return
		}

		let current = true
		void (async () => {
			// XIVAPI v1 was retired; v2 returns the icon as a game path we turn into a PNG URL.
			let data = { Icon: null, Name: "", ActionCategoryTargetID: 0 }
			try {
				const res = await fetch(
					`https://v2.xivapi.com/api/sheet/Action/${actionId}?fields=Name,Icon,ActionCategory`,
					{ mode: "cors" }
				)
				if (res.ok) {
					const fields = (await res.json()).fields || {}
					const icon = fields.Icon || {}
					const path = icon.id === 0 ? null : icon.path_hr1 || icon.path
					data = {
						Icon: path ? ICON_BASE + encodeURIComponent(path) : null,
						Name: fields.Name || "",
						ActionCategoryTargetID: (fields.ActionCategory || {}).value || 0,
					}
				}
			} catch (e) {
				// Cache the miss below so a dead action id is not refetched on every render.
			}
			if (current) {
				actionMap.set(actionId, data)
				setApiData(data)
			}
		})()

		return () => {
			current = false
		}
	}, [actionId])

	if (apiData === undefined || !apiData.Icon) {
		return null
	}

	return (
		<img
			className={
				gcdOverrides.has(actionId) ||
				(!ogcdOverrides.has(actionId) && apiData.ActionCategoryTargetID !== 4)
					? `gcd ${additionalClasses}`
					: `ogcd ${additionalClasses}`
			}
			src={apiData.Icon}
			alt={apiData.Name || ""}
		/>
	)
}
