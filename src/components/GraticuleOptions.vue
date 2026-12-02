<template lang="pug">
#GraticuleOptions
  form#graticule-search.db.mb4.mt3
    //- .dib Search
    input.dib.ml1(v-model="searchQuery" type="text" placeholder="Find graticule")
    button.dib.pa1.ml1.button.tc(type="submit" @click.prevent="clickSearch")
      //- svg(
      //-   xmlns="http://www.w3.org/2000/svg"
      //-   width="16"
      //-   height="16"
      //-   viewBox="0 0 24 24"
      //-   fill="none"
      //-   stroke="currentColor"
      //-   stroke-width="2"
      //-   stroke-linecap="round"
      //-   stroke-linejoin="round"
      //-   class="mr2"
      //- )
      //-   circle(cx="11" cy="11" r="8")
      //-   line(x1="21" y1="21" x2="16.65" y2="16.65")
      | 🔍 Search
  .db.mv3
    .dib(style="width:3rem") Color:
    select(v-model="graticules.fillStyle")
        option(value="none") None
        option(value="uninitiated") Unlocked graticules
        option(value="ratio") Success ratio
        option(value="expeditions") Expedition count
        option(value="daysSinceExpedition") Recently active
        option(value="totalParticipants") Total participants
        option(value="firstParticipants") First successful participant
        option(value="lastParticipants") Recent participant
        option(value="mostSuccessfulParticipants") Most successful participant
  .db.mv3
    .dib(style="width:3rem") Text:
    select(v-model="graticules.infoLabel")
        option(value="none")
        option(value="ratio") Success ratio
        option(value="expeditions") Expedition count
        option(value="daysSinceExpedition") Recently active
        option(value="totalParticipants") Total participants
        option(value="firstParticipants") First successful participants
        option(value="lastParticipants") Recent successful participants
        option(value="mostSuccessfulParticipants") Most successful participants
        option(value="firstSuccessDate") First success date
        option(value="history") History
</template>

<script lang="ts">
import { EventBus } from '@/EventBus'
import { findGraticuleByQuery } from '@/mapping/graticules/graticuleNames'
import { selectGraticuleByXY } from '@/mapping/mappingGraticules'
export default {
  data: () => ({
    graticules: {
      showGraticules: true,
      showGraticuleLabels: true,
      fillStyle: 'uninitiated',
      infoLabel: 'none',
    },
    searchQuery: '',
  }),
  created() {
    window.GraticuleOptions = this
    window.app.GraticuleOptions = this
  },
  computed: {
    graticuleFillStyle() {
      return this.graticules.fillStyle
    },
  },
  methods: {
    async clickSearch() {
      // EventBus.$emit('graticule-search', this.searchQuery)
      if (!this.searchQuery.trim()) {
        return
      }
      const graticule = await findGraticuleByQuery(this.searchQuery.trim())
      console.log(graticule)
      if (graticule) {
        const yx = graticule[0].split(',')
        const [lat, lon] = yx.map((x) => parseFloat(x + '.5'))
        window.map.flyTo({
          center: [lon, lat],
          zoom: 7,
        })
        selectGraticuleByXY(window.map, yx[1], yx[0])
        this.searchQuery = ''
      }
    },
  },
  watch: {
    graticuleFillStyle() {
      if (this.graticules.fillStyle !== 'none' && this.graticules.fillStyle !== 'uninitiated') {
        this.graticules.infoLabel = this.graticules.fillStyle
      }
    },
    graticules: {
      deep: true,
      handler() {
        EventBus.$emit('graticule-options-change', this.graticules)
      },
    },
  },
}
</script>

<style scoped>
.button:hover {
  background: #555;
}
.button {
  border: 1px solid #666;
  background: #333;
  color: #ccc;
}
</style>
